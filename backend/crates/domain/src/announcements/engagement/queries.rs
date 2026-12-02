use chrono::NaiveDate;
use kernel::error::Result;
use sqlx::{PgConnection, PgPool};

use super::aggregate::{DailyDelta, EventWrite};

pub struct Clock {
    pub day: NaiveDate,
    pub hour: i16,
}

pub async fn live_category(pool: &PgPool, city: &str, listing_id: &str) -> Result<Option<Option<String>>> {
    let row = sqlx::query_as::<_, (Option<String>,)>(
        "SELECT category_id FROM listings WHERE id = $1 AND city_id = $2 AND status = 'LIVE'",
    )
    .bind(listing_id)
    .bind(city)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(category_id,)| category_id))
}

pub async fn clock(connection: &mut PgConnection, city: &str) -> Result<Clock> {
    let (day, hour) = sqlx::query_as::<_, (NaiveDate, i16)>(
        "SELECT (now() AT TIME ZONE t.tz)::date, EXTRACT(HOUR FROM now() AT TIME ZONE t.tz)::smallint
         FROM (SELECT COALESCE((SELECT timezone FROM cities WHERE code = $1), 'UTC') AS tz) t",
    )
    .bind(city)
    .fetch_one(connection)
    .await?;
    Ok(Clock { day, hour })
}

pub async fn lock_session(connection: &mut PgConnection, listing_id: &str, session_id: &str, day: NaiveDate) -> Result<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1 || ':' || $2 || ':' || $3::date::text, 0))")
        .bind(listing_id)
        .bind(session_id)
        .bind(day)
        .execute(connection)
        .await?;
    Ok(())
}

pub async fn session_rows(connection: &mut PgConnection, listing_id: &str, session_id: &str, day: NaiveDate) -> Result<Vec<(String, i32)>> {
    Ok(sqlx::query_as::<_, (String, i32)>(
        "SELECT event_type, value FROM listing_engagement_events WHERE listing_id = $1 AND session_id = $2 AND day = $3",
    )
    .bind(listing_id)
    .bind(session_id)
    .bind(day)
    .fetch_all(connection)
    .await?)
}

pub async fn visitor_seen(connection: &mut PgConnection, listing_id: &str, day: NaiveDate, event_type: &str, visitor_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM listing_engagement_events WHERE day = $1 AND listing_id = $2 AND event_type = $3 AND visitor_id = $4)",
    )
    .bind(day)
    .bind(listing_id)
    .bind(event_type)
    .bind(visitor_id)
    .fetch_one(connection)
    .await?)
}

pub struct EventContext<'a> {
    pub city: &'a str,
    pub listing_id: &'a str,
    pub session_id: &'a str,
    pub visitor_id: &'a str,
    pub source: Option<&'a str>,
    pub device: Option<&'a str>,
    pub day: NaiveDate,
}

pub async fn upsert_event(connection: &mut PgConnection, context: &EventContext<'_>, write: &EventWrite) -> Result<()> {
    sqlx::query(
        "INSERT INTO listing_engagement_events (listing_id, session_id, event_type, day, city_id, visitor_id, value, source, device)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (listing_id, session_id, event_type, day)
         DO UPDATE SET value = GREATEST(listing_engagement_events.value, EXCLUDED.value), updated_at = now()",
    )
    .bind(context.listing_id)
    .bind(context.session_id)
    .bind(write.event_type)
    .bind(context.day)
    .bind(context.city)
    .bind(context.visitor_id)
    .bind(write.value)
    .bind(context.source)
    .bind(context.device)
    .execute(connection)
    .await?;
    Ok(())
}

pub async fn upsert_daily(
    connection: &mut PgConnection,
    context: &EventContext<'_>,
    category_id: Option<&str>,
    delta: &DailyDelta,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO listing_engagement_daily AS d (
            day, listing_id, event_type, city_id, category_id, event_count, unique_visitors, value_sum,
            qualified_count, qualified_value_sum,
            source_search, source_direct, source_share, source_social, source_external,
            device_mobile, device_tablet, device_desktop, clicked_count, engaged_count, bounced_count
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
         ON CONFLICT (day, listing_id, event_type) DO UPDATE SET
            category_id = COALESCE(EXCLUDED.category_id, d.category_id),
            event_count = d.event_count + EXCLUDED.event_count,
            unique_visitors = d.unique_visitors + EXCLUDED.unique_visitors,
            value_sum = d.value_sum + EXCLUDED.value_sum,
            qualified_count = d.qualified_count + EXCLUDED.qualified_count,
            qualified_value_sum = d.qualified_value_sum + EXCLUDED.qualified_value_sum,
            source_search = d.source_search + EXCLUDED.source_search,
            source_direct = d.source_direct + EXCLUDED.source_direct,
            source_share = d.source_share + EXCLUDED.source_share,
            source_social = d.source_social + EXCLUDED.source_social,
            source_external = d.source_external + EXCLUDED.source_external,
            device_mobile = d.device_mobile + EXCLUDED.device_mobile,
            device_tablet = d.device_tablet + EXCLUDED.device_tablet,
            device_desktop = d.device_desktop + EXCLUDED.device_desktop,
            clicked_count = d.clicked_count + EXCLUDED.clicked_count,
            engaged_count = d.engaged_count + EXCLUDED.engaged_count,
            bounced_count = d.bounced_count + EXCLUDED.bounced_count,
            updated_at = now()",
    )
    .bind(context.day)
    .bind(context.listing_id)
    .bind(delta.event_type)
    .bind(context.city)
    .bind(category_id)
    .bind(delta.event_count)
    .bind(delta.unique_visitors)
    .bind(delta.value_sum)
    .bind(delta.qualified_count)
    .bind(delta.qualified_value_sum)
    .bind(delta.sources[0])
    .bind(delta.sources[1])
    .bind(delta.sources[2])
    .bind(delta.sources[3])
    .bind(delta.sources[4])
    .bind(delta.devices[0])
    .bind(delta.devices[1])
    .bind(delta.devices[2])
    .bind(delta.clicked)
    .bind(delta.engaged)
    .bind(delta.bounced)
    .execute(connection)
    .await?;
    Ok(())
}

pub async fn bump_hour(connection: &mut PgConnection, context: &EventContext<'_>, hour: i16) -> Result<()> {
    sqlx::query(
        "INSERT INTO listing_engagement_hourly AS h (day, listing_id, hour, city_id, views)
         VALUES ($1, $2, $3, $4, 1)
         ON CONFLICT (day, listing_id, hour) DO UPDATE SET views = h.views + 1",
    )
    .bind(context.day)
    .bind(context.listing_id)
    .bind(hour)
    .bind(context.city)
    .execute(connection)
    .await?;
    Ok(())
}
