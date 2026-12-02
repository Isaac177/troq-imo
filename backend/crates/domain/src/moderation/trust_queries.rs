use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool};

use super::trust_types::{ReportReasonView, TrustEventView, TrustView};

const EVENT_COLUMNS: &str = "id, owner_id, kind, reason_code, note, level, listing_id, expires_at, revoked_at, created_by, created_at";

pub async fn owner_exists(conn: &mut PgConnection, owner_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1)").bind(owner_id).fetch_one(conn).await?)
}

pub async fn ensure_row(conn: &mut PgConnection, owner_id: &str) -> Result<()> {
    sqlx::query("INSERT INTO seller_trust (owner_id) VALUES ($1) ON CONFLICT (owner_id) DO NOTHING")
        .bind(owner_id)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn view(conn: &mut PgConnection, owner_id: &str) -> Result<Option<TrustView>> {
    let row = sqlx::query_as::<_, TrustView>(
        r#"SELECT t.owner_id, t.verification_level,
                  (SELECT count(*) FROM seller_trust_events e
                   WHERE e.owner_id = t.owner_id AND e.kind = 'STRIKE' AND e.revoked_at IS NULL AND e.expires_at > now()) AS active_strikes,
                  CASE WHEN t.limited_until > now() THEN t.limited_until END AS limited_until,
                  t.response_rate::float8 AS response_rate, t.response_sample, t.updated_at
           FROM seller_trust t WHERE t.owner_id = $1"#,
    )
    .bind(owner_id)
    .fetch_optional(conn)
    .await?;
    Ok(row)
}

pub async fn events(pool: &PgPool, owner_id: &str, kind: Option<&str>, page: PageRequest) -> Result<(Vec<TrustEventView>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT count(*) FROM seller_trust_events WHERE owner_id = $1 AND ($2::text IS NULL OR kind = $2)")
        .bind(owner_id)
        .bind(kind)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, TrustEventView>(&format!(
        "SELECT {EVENT_COLUMNS} FROM seller_trust_events WHERE owner_id = $1 AND ($2::text IS NULL OR kind = $2) \
         ORDER BY created_at DESC, id LIMIT $3 OFFSET $4"
    ))
    .bind(owner_id)
    .bind(kind)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn set_level(conn: &mut PgConnection, owner_id: &str, level: &str, user_id: &str) -> Result<()> {
    sqlx::query("UPDATE seller_trust SET verification_level = $2, updated_by = $3, updated_at = now() WHERE owner_id = $1")
        .bind(owner_id)
        .bind(level)
        .bind(user_id)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn set_limit(conn: &mut PgConnection, owner_id: &str, days: Option<i64>, user_id: &str) -> Result<()> {
    sqlx::query(
        "UPDATE seller_trust SET limited_until = CASE WHEN $2::bigint IS NULL THEN NULL ELSE now() + make_interval(days => $2::int) END, updated_by = $3, updated_at = now() WHERE owner_id = $1",
    )
    .bind(owner_id)
    .bind(days)
    .bind(user_id)
    .execute(conn)
    .await?;
    Ok(())
}

pub struct NewEvent<'a> {
    pub id: &'a str,
    pub owner_id: &'a str,
    pub kind: &'a str,
    pub reason_code: Option<&'a str>,
    pub note: &'a str,
    pub level: Option<&'a str>,
    pub listing_id: Option<&'a str>,
    pub expire_days: Option<i64>,
    pub user_id: &'a str,
}

pub async fn insert_event(conn: &mut PgConnection, event: NewEvent<'_>) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO seller_trust_events (id, owner_id, kind, reason_code, note, level, listing_id, expires_at, created_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7,
                   CASE WHEN $8::bigint IS NULL THEN NULL ELSE now() + make_interval(days => $8::int) END, $9)"#,
    )
    .bind(event.id)
    .bind(event.owner_id)
    .bind(event.kind)
    .bind(event.reason_code)
    .bind(event.note)
    .bind(event.level)
    .bind(event.listing_id)
    .bind(event.expire_days)
    .bind(event.user_id)
    .execute(conn)
    .await?;
    Ok(())
}

pub async fn revoke_strike(conn: &mut PgConnection, strike_id: &str, user_id: &str) -> Result<Option<String>> {
    let owner: Option<String> = sqlx::query_scalar(
        r#"UPDATE seller_trust_events SET revoked_at = now(), revoked_by = $2
           WHERE id = $1 AND kind = 'STRIKE' AND revoked_at IS NULL RETURNING owner_id"#,
    )
    .bind(strike_id)
    .bind(user_id)
    .fetch_optional(conn)
    .await?;
    Ok(owner)
}

pub async fn strike_state(conn: &mut PgConnection, strike_id: &str) -> Result<Option<bool>> {
    let row: Option<bool> = sqlx::query_scalar("SELECT revoked_at IS NOT NULL FROM seller_trust_events WHERE id = $1 AND kind = 'STRIKE'")
        .bind(strike_id)
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn active_strikes(conn: &mut PgConnection, owner_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar(
        "SELECT count(*) FROM seller_trust_events WHERE owner_id = $1 AND kind = 'STRIKE' AND revoked_at IS NULL AND expires_at > now()",
    )
    .bind(owner_id)
    .fetch_one(conn)
    .await?)
}

pub async fn reasons(pool: &PgPool, category_id: Option<&str>) -> Result<Vec<ReportReasonView>> {
    let rows = sqlx::query_as::<_, ReportReasonView>(
        r#"SELECT r.code, r.name_en, r.name_fr, r.category_path, r.position FROM report_reasons r
           WHERE r.active AND (r.category_path IS NULL OR EXISTS (
               SELECT 1 FROM categories c WHERE c.id = $1 AND (c.path = r.category_path OR c.path LIKE r.category_path || '/%')))
           ORDER BY r.position, r.code"#,
    )
    .bind(category_id)
    .fetch_all(pool)
    .await?;
    Ok(rows)
}
