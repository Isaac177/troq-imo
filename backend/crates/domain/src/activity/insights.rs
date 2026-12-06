use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use serde_json::Value;
use sqlx::PgPool;

use super::insights_engagement::{favourites_sql, search_sql};
use super::insights_visitors::{LIVE_SQL, SESSIONS_FROM, SESSIONS_SELECT, VISITORS_SQL};
use super::maintenance;

const MAX_DAYS: i64 = 365;

fn window(days: Option<i64>) -> i32 {
    days.unwrap_or(30).clamp(1, MAX_DAYS) as i32
}

async fn json_one(pool: &PgPool, sql: &str, days: Option<i32>) -> Result<Value> {
    let query = sqlx::query_scalar::<_, Value>(sql);
    let query = match days {
        Some(value) => query.bind(value),
        None => query,
    };
    Ok(query.fetch_one(pool).await?)
}

pub async fn visitors(pool: &PgPool, days: Option<i64>) -> Result<Value> {
    json_one(pool, VISITORS_SQL, Some(window(days))).await
}

pub async fn live(pool: &PgPool) -> Result<Value> {
    json_one(pool, LIVE_SQL, None).await
}

pub async fn search(pool: &PgPool, days: Option<i64>) -> Result<Value> {
    json_one(pool, search_sql(), Some(window(days))).await
}

pub async fn favourites(pool: &PgPool, days: Option<i64>) -> Result<Value> {
    json_one(pool, &favourites_sql(), Some(window(days))).await
}

pub async fn sessions(pool: &PgPool, active: bool, device_id: Option<&str>, page: PageRequest) -> Result<Page<Value>> {
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) {SESSIONS_FROM}"))
        .bind(active)
        .bind(device_id)
        .fetch_one(pool)
        .await?;
    let sql = format!(
        "SELECT COALESCE(jsonb_agg(to_jsonb(r)), '[]'::jsonb) FROM (SELECT {SESSIONS_SELECT} {SESSIONS_FROM} ORDER BY s.last_event_at DESC LIMIT $3 OFFSET $4) r"
    );
    let rows: Value = sqlx::query_scalar(&sql)
        .bind(active)
        .bind(device_id)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_one(pool)
        .await?;
    let items = match rows {
        Value::Array(items) => items,
        _ => Vec::new(),
    };
    Ok(Page::new(items, total, page))
}

pub async fn retention(pool: &PgPool) -> Result<super::types::RetentionView> {
    maintenance::retention(pool).await
}
