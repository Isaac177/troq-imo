use chrono::{DateTime, Utc};
use kernel::error::{Error, Result};
use serde_json::Value;
use sqlx::PgPool;

use super::messages::{ACTIVITY_DEVICE_NOT_FOUND, ACTIVITY_RATE_LIMITED, ACTIVITY_SESSION_CONFLICT};
use super::types::{IngestInput, IngestResult, ValidEvent};
use super::validators;

const MAX_EVENTS_PER_MINUTE: i64 = 300;

async fn recent_count(pool: &PgPool, device_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM activity_events WHERE device_id = $1 AND received_at > now() - interval '1 minute'")
        .bind(device_id)
        .fetch_one(pool)
        .await?)
}

async fn device_exists(pool: &PgPool, device_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM devices WHERE id = $1)").bind(device_id).fetch_one(pool).await?)
}

pub async fn ingest(pool: &PgPool, input: IngestInput) -> Result<IngestResult> {
    let device_id = crate::devices::checked_device_id(&input.device_id)?.to_string();
    let session_id = validators::session_id(&input.session_id)?.to_string();
    let events = validators::batch(input.events)?;
    if !device_exists(pool, &device_id).await? {
        return Err(Error::not_found(ACTIVITY_DEVICE_NOT_FOUND));
    }
    if recent_count(pool, &device_id).await? + events.len() as i64 > MAX_EVENTS_PER_MINUTE {
        return Err(Error::too_many_requests(ACTIVITY_RATE_LIMITED));
    }
    let screens = events.iter().filter(|event| event.kind == "screen_view" || event.kind == "listing_view").count() as i32;
    let last = events.iter().map(|event| event.occurred_at).max().unwrap_or_else(Utc::now);
    let first = events.iter().map(|event| event.occurred_at).min().unwrap_or_else(Utc::now);
    let mut tx = pool.begin().await?;
    let touched = sqlx::query(
        r#"INSERT INTO activity_sessions (id, device_id, platform, city_id, started_at, last_event_at, event_count, screen_count)
           SELECT $1, d.id, d.platform, d.city_id, $3, $4, $5, $6 FROM devices d WHERE d.id = $2
           ON CONFLICT (id) DO UPDATE SET
               last_event_at = GREATEST(activity_sessions.last_event_at, EXCLUDED.last_event_at),
               event_count = activity_sessions.event_count + EXCLUDED.event_count,
               screen_count = activity_sessions.screen_count + EXCLUDED.screen_count
           WHERE activity_sessions.device_id = EXCLUDED.device_id"#,
    )
    .bind(&session_id)
    .bind(&device_id)
    .bind(first)
    .bind(last)
    .bind(events.len() as i32)
    .bind(screens)
    .execute(&mut *tx)
    .await?
    .rows_affected();
    if touched == 0 {
        return Err(Error::conflict(ACTIVITY_SESSION_CONFLICT));
    }
    insert_events(&mut tx, &device_id, &session_id, &events).await?;
    sqlx::query("UPDATE devices SET last_seen_at = GREATEST(last_seen_at, $2) WHERE id = $1")
        .bind(&device_id)
        .bind(last)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    Ok(IngestResult { accepted: events.len() as i64 })
}

async fn insert_events(tx: &mut sqlx::PgConnection, device_id: &str, session_id: &str, events: &[ValidEvent]) -> Result<()> {
    let kinds: Vec<&str> = events.iter().map(|event| event.kind.as_str()).collect();
    let screens: Vec<Option<&str>> = events.iter().map(|event| event.screen.as_deref()).collect();
    let target_types: Vec<Option<&str>> = events.iter().map(|event| event.target_type.as_deref()).collect();
    let target_ids: Vec<Option<&str>> = events.iter().map(|event| event.target_id.as_deref()).collect();
    let queries: Vec<Option<&str>> = events.iter().map(|event| event.query.as_deref()).collect();
    let props: Vec<Value> = events.iter().map(|event| event.props.clone()).collect();
    let times: Vec<DateTime<Utc>> = events.iter().map(|event| event.occurred_at).collect();
    sqlx::query(
        r#"INSERT INTO activity_events (device_id, session_id, kind, screen, target_type, target_id, query, props, occurred_at)
           SELECT $1, $2, t.kind, t.screen, t.target_type, t.target_id, t.query, t.props, t.occurred_at
           FROM UNNEST($3::text[], $4::text[], $5::text[], $6::text[], $7::text[], $8::jsonb[], $9::timestamptz[])
               AS t(kind, screen, target_type, target_id, query, props, occurred_at)"#,
    )
    .bind(device_id)
    .bind(session_id)
    .bind(&kinds)
    .bind(&screens)
    .bind(&target_types)
    .bind(&target_ids)
    .bind(&queries)
    .bind(&props)
    .bind(&times)
    .execute(&mut *tx)
    .await?;
    Ok(())
}
