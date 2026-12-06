use kernel::error::Result;
use sqlx::{PgConnection, PgPool};

use super::types::CurrentRate;

const CURRENT_SQL: &str = "SELECT DISTINCT ON (currency) currency, (cdf_per_unit * 10000)::bigint AS rate_scaled, effective_from FROM currency_rates \
    WHERE status = 'ACTIVE' AND effective_from <= now() AND ($1::text IS NULL OR currency = $1) ORDER BY currency, effective_from DESC, created_at DESC";

pub async fn current(pool: &PgPool, currency: Option<&str>) -> Result<Vec<CurrentRate>> {
    Ok(sqlx::query_as::<_, CurrentRate>(CURRENT_SQL).bind(currency).fetch_all(pool).await?)
}

pub async fn replace(conn: &mut PgConnection, id: &str, currency: &str, rate_scaled: i64, user_id: &str) -> Result<()> {
    sqlx::query("UPDATE currency_rates SET status = 'ARCHIVED', version = version + 1, updated_at = now() WHERE currency = $1 AND status = 'ACTIVE'")
        .bind(currency)
        .execute(&mut *conn)
        .await?;
    sqlx::query("INSERT INTO currency_rates (id, currency, cdf_per_unit, effective_from, created_by) VALUES ($1, $2, $3::bigint::numeric / 10000, now(), $4)")
        .bind(id)
        .bind(currency)
        .bind(rate_scaled)
        .bind(user_id)
        .execute(&mut *conn)
        .await?;
    Ok(())
}
