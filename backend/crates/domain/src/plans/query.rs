use chrono::{DateTime, Utc};
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{FromRow, PgConnection, PgPool};

use super::types::{PlanRow, PLAN_COLUMNS};

#[derive(Debug, FromRow)]
pub struct EffectivePlan {
    #[sqlx(flatten)]
    pub plan: PlanRow,
    pub subscription_ends_at: Option<DateTime<Utc>>,
}

pub async fn list(pool: &PgPool, status: Option<&str>, page: PageRequest) -> Result<(Vec<PlanRow>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM plans WHERE ($1::text IS NULL OR status = $1)")
        .bind(status)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, PlanRow>(&format!(
        "SELECT {PLAN_COLUMNS} FROM plans p WHERE ($1::text IS NULL OR p.status = $1) ORDER BY p.position, p.id LIMIT $2 OFFSET $3"
    ))
    .bind(status)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn find(pool: &PgPool, plan_id: &str) -> Result<Option<PlanRow>> {
    Ok(sqlx::query_as::<_, PlanRow>(&format!("SELECT {PLAN_COLUMNS} FROM plans p WHERE p.id = $1"))
        .bind(plan_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn lock(conn: &mut PgConnection, plan_id: &str) -> Result<Option<PlanRow>> {
    Ok(sqlx::query_as::<_, PlanRow>(&format!("SELECT {PLAN_COLUMNS} FROM plans p WHERE p.id = $1 FOR UPDATE"))
        .bind(plan_id)
        .fetch_optional(conn)
        .await?)
}

pub async fn effective(conn: &mut PgConnection, owner_id: &str) -> Result<Option<EffectivePlan>> {
    Ok(sqlx::query_as::<_, EffectivePlan>(&format!(
        r#"SELECT {PLAN_COLUMNS}, s.ends_at AS subscription_ends_at
           FROM plans p
           LEFT JOIN owner_plan_subscriptions s ON s.plan_id = p.id AND s.owner_id = $1 AND s.status = 'ACTIVE'
               AND (s.ends_at IS NULL OR s.ends_at > now())
           WHERE s.id IS NOT NULL OR p.is_free
           ORDER BY (s.id IS NULL), p.id
           LIMIT 1"#
    ))
    .bind(owner_id)
    .fetch_optional(conn)
    .await?)
}

pub async fn active_offer_count(conn: &mut PgConnection, owner_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar(
        "SELECT COUNT(*) FROM listings WHERE owner_id = $1 AND status IN ('PENDING', 'LIVE', 'PAUSED')",
    )
    .bind(owner_id)
    .fetch_one(conn)
    .await?)
}

pub async fn lock_owner(conn: &mut PgConnection, owner_id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1 FOR UPDATE")
        .bind(owner_id)
        .fetch_optional(conn)
        .await?)
}

pub async fn owner_state(pool: &PgPool, owner_id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(pool)
        .await?)
}
