use std::sync::atomic::{AtomicI64, Ordering};

use chrono::Utc;
use kernel::error::{Error, Result};
use sqlx::PgPool;

use super::messages::ACTIVITY_RETENTION_INVALID;
use super::types::{MaintenanceView, RetentionView};

const MAX_DAYS_PER_RUN: i64 = 31;
const AUTO_INTERVAL_SECONDS: i64 = 3600;

static LAST_AUTO_RUN: AtomicI64 = AtomicI64::new(0);

pub async fn retention(pool: &PgPool) -> Result<RetentionView> {
    let row: (i32, Option<String>) = sqlx::query_as(
        r#"SELECT COALESCE((SELECT value_int FROM activity_settings WHERE key = 'RETENTION_DAYS'), 90),
                  (SELECT to_char(to_date(value_int::text, 'YYYYMMDD'), 'YYYY-MM-DD') FROM activity_settings WHERE key = 'ROLLED_UP_THROUGH')"#,
    )
    .fetch_one(pool)
    .await?;
    Ok(RetentionView { days: row.0, rolled_up_through: row.1 })
}

pub async fn set_retention(pool: &PgPool, days: i32, user_id: &str) -> Result<RetentionView> {
    if !(7..=730).contains(&days) {
        return Err(Error::bad_request(ACTIVITY_RETENTION_INVALID));
    }
    sqlx::query(
        r#"INSERT INTO activity_settings (key, value_int, updated_by) VALUES ('RETENTION_DAYS', $1, $2)
           ON CONFLICT (key) DO UPDATE SET value_int = EXCLUDED.value_int, updated_by = EXCLUDED.updated_by, updated_at = now()"#,
    )
    .bind(days)
    .bind(user_id)
    .execute(pool)
    .await?;
    retention(pool).await
}

pub async fn run(pool: &PgPool) -> Result<MaintenanceView> {
    let days = retention(pool).await?.days;
    let pending: Vec<chrono::NaiveDate> = sqlx::query_scalar(
        r#"SELECT d::date FROM generate_series(
               COALESCE((SELECT to_date(value_int::text, 'YYYYMMDD') + 1 FROM activity_settings WHERE key = 'ROLLED_UP_THROUGH'),
                        (SELECT MIN(occurred_at)::date FROM activity_events), current_date),
               current_date - 1, interval '1 day') d
           LIMIT $1"#,
    )
    .bind(MAX_DAYS_PER_RUN)
    .fetch_all(pool)
    .await?;
    let mut rolled = 0;
    for day in &pending {
        sqlx::query("SELECT activity_rollup_day($1)").bind(day).execute(pool).await?;
        sqlx::query(
            r#"INSERT INTO activity_settings (key, value_int) VALUES ('ROLLED_UP_THROUGH', to_char($1::date, 'YYYYMMDD')::int)
               ON CONFLICT (key) DO UPDATE SET value_int = EXCLUDED.value_int, updated_at = now()"#,
        )
        .bind(day)
        .execute(pool)
        .await?;
        rolled += 1;
    }
    let pruned = sqlx::query(
        r#"DELETE FROM activity_events
           WHERE occurred_at < (current_date - $1::int)
             AND occurred_at::date <= COALESCE((SELECT to_date(value_int::text, 'YYYYMMDD') FROM activity_settings WHERE key = 'ROLLED_UP_THROUGH'), current_date - 1000)"#,
    )
    .bind(days)
    .execute(pool)
    .await?
    .rows_affected() as i64;
    sqlx::query("DELETE FROM activity_sessions s WHERE s.last_event_at < (current_date - $1::int) AND NOT EXISTS (SELECT 1 FROM activity_events e WHERE e.session_id = s.id)")
        .bind(days)
        .execute(pool)
        .await?;
    Ok(MaintenanceView { days_rolled_up: rolled, events_pruned: pruned })
}

pub fn due() -> bool {
    let now = Utc::now().timestamp();
    let last = LAST_AUTO_RUN.load(Ordering::Relaxed);
    now - last >= AUTO_INTERVAL_SECONDS && LAST_AUTO_RUN.compare_exchange(last, now, Ordering::Relaxed, Ordering::Relaxed).is_ok()
}
