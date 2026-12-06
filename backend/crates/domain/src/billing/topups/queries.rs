use kernel::{PageRequest, Result};
use sqlx::{PgPool, Postgres, Transaction};

use super::types::{TopupRow, PENDING};

const COLUMNS: &str = r#"id, city_id, "operatorId" AS owner_id, reference, amount::bigint AS amount, currency, charged_amount, rate_scaled, provider, phone, state,
    "depositId" AS deposit_id, reason, "requestedByUserId" AS requested_by, "createdAt" AS created_at, "settledAt" AS settled_at"#;

pub struct NewTopup<'a> {
    pub id: &'a str,
    pub city: &'a str,
    pub owner_id: &'a str,
    pub reference: &'a str,
    pub amount: i64,
    pub currency: &'a str,
    pub charged_amount: i64,
    pub rate_scaled: Option<i64>,
    pub provider: &'a str,
    pub phone: &'a str,
    pub user_id: &'a str,
}

pub async fn insert(pool: &PgPool, topup: NewTopup<'_>) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO stay_credit_topups (id, city_id, "operatorId", reference, amount, currency, charged_amount, rate_scaled, provider, phone, "requestedByUserId")
           VALUES ($1, $2, $3, $4, $5::bigint::numeric, $6, $7, $8, $9, $10, $11)"#,
    )
    .bind(topup.id)
    .bind(topup.city)
    .bind(topup.owner_id)
    .bind(topup.reference)
    .bind(topup.amount)
    .bind(topup.currency)
    .bind(topup.charged_amount)
    .bind(topup.rate_scaled)
    .bind(topup.provider)
    .bind(topup.phone)
    .bind(topup.user_id)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn get(pool: &PgPool, id: &str) -> Result<Option<TopupRow>> {
    Ok(sqlx::query_as::<_, TopupRow>(&format!("SELECT {COLUMNS} FROM stay_credit_topups WHERE id = $1")).bind(id).fetch_optional(pool).await?)
}

pub async fn lock_by_reference(tx: &mut Transaction<'_, Postgres>, reference: &str) -> Result<Option<TopupRow>> {
    Ok(sqlx::query_as::<_, TopupRow>(&format!("SELECT {COLUMNS} FROM stay_credit_topups WHERE reference = $1 FOR UPDATE"))
        .bind(reference)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn pending_count(pool: &PgPool, owner_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar(r#"SELECT COUNT(*) FROM stay_credit_topups WHERE "operatorId" = $1 AND state = $2"#)
        .bind(owner_id)
        .bind(PENDING)
        .fetch_one(pool)
        .await?)
}

pub async fn list(pool: &PgPool, owner_id: &str, page: PageRequest) -> Result<(Vec<TopupRow>, i64)> {
    let total: i64 = sqlx::query_scalar(r#"SELECT COUNT(*) FROM stay_credit_topups WHERE "operatorId" = $1"#).bind(owner_id).fetch_one(pool).await?;
    let rows = sqlx::query_as::<_, TopupRow>(&format!(
        r#"SELECT {COLUMNS} FROM stay_credit_topups WHERE "operatorId" = $1 ORDER BY "createdAt" DESC, id DESC LIMIT $2 OFFSET $3"#
    ))
    .bind(owner_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn finish(
    tx: &mut Transaction<'_, Postgres>,
    id: &str,
    state: &str,
    deposit_id: Option<&str>,
    reason: Option<&str>,
) -> Result<()> {
    sqlx::query(
        r#"UPDATE stay_credit_topups SET state = $2, "depositId" = COALESCE($3, "depositId"), reason = $4, "settledAt" = now(), "updatedAt" = now()
           WHERE id = $1 AND state = 'PENDING'"#,
    )
    .bind(id)
    .bind(state)
    .bind(deposit_id)
    .bind(reason)
    .execute(&mut **tx)
    .await?;
    Ok(())
}
