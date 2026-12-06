use std::collections::HashMap;

use kernel::error::Result;
use serde_json::Value;
use sqlx::{PgConnection, PgPool};

use super::types::Flag;

#[derive(Debug, sqlx::FromRow)]
pub struct Facts {
    pub id: String,
    pub owner_id: String,
    pub city_id: String,
    pub category_id: Option<String>,
    pub listing_type: Option<String>,
    pub price_cdf: Option<i64>,
    pub price_usd: Option<i64>,
    pub attributes: Value,
    pub has_location: bool,
    pub owner_age_days: i32,
}

#[derive(Debug, sqlx::FromRow)]
pub struct TextRow {
    pub locale: String,
    pub title: String,
    pub description: String,
}

#[derive(Debug, Default, sqlx::FromRow)]
pub struct TrustRow {
    pub verification_level: String,
    pub active_strikes: i64,
    pub limited: bool,
}

pub async fn facts(conn: &mut PgConnection, listing_id: &str) -> Result<Option<Facts>> {
    let row = sqlx::query_as::<_, Facts>(
        r#"SELECT l.id, l.owner_id, l.city_id, l.category_id, l.listing_type, l.price_cdf, l.price_usd, l.attributes,
                  l.location IS NOT NULL AS has_location,
                  GREATEST(0, EXTRACT(DAY FROM now() - o.created_at))::int AS owner_age_days
           FROM listings l JOIN owners o ON o.id = l.owner_id
           WHERE l.id = $1"#,
    )
    .bind(listing_id)
    .fetch_optional(conn)
    .await?;
    Ok(row)
}

pub async fn texts(conn: &mut PgConnection, listing_id: &str) -> Result<Vec<TextRow>> {
    let rows = sqlx::query_as::<_, TextRow>("SELECT locale, title, description FROM listing_translations WHERE listing_id = $1 ORDER BY locale")
        .bind(listing_id)
        .fetch_all(conn)
        .await?;
    Ok(rows)
}

pub async fn settings(pool: &PgPool) -> Result<HashMap<String, i64>> {
    let rows: Vec<(String, i32)> = sqlx::query_as("SELECT key, value_int FROM moderation_settings").fetch_all(pool).await?;
    Ok(rows.into_iter().map(|(key, value)| (key, i64::from(value))).collect())
}

pub async fn trust(conn: &mut PgConnection, owner_id: &str) -> Result<TrustRow> {
    let row = sqlx::query_as::<_, TrustRow>(
        r#"SELECT COALESCE(t.verification_level, 'NONE') AS verification_level,
                  (SELECT count(*) FROM seller_trust_events e
                   WHERE e.owner_id = $1 AND e.kind = 'STRIKE' AND e.revoked_at IS NULL AND e.expires_at > now()) AS active_strikes,
                  COALESCE(t.limited_until > now(), false) AS limited
           FROM (SELECT $1::text AS id) x LEFT JOIN seller_trust t ON t.owner_id = x.id"#,
    )
    .bind(owner_id)
    .fetch_optional(conn)
    .await?;
    Ok(row.unwrap_or_default())
}

pub async fn posted_today(conn: &mut PgConnection, owner_id: &str, listing_id: &str, category_id: Option<&str>) -> Result<(i64, i64)> {
    let row: (i64, i64) = sqlx::query_as(
        r#"SELECT count(*), count(*) FILTER (WHERE category_id = $3)
           FROM listings
           WHERE owner_id = $1 AND id <> $2 AND created_at >= now() - interval '1 day' AND status <> 'REMOVED'"#,
    )
    .bind(owner_id)
    .bind(listing_id)
    .bind(category_id)
    .fetch_one(conn)
    .await?;
    Ok(row)
}

pub async fn price_median(conn: &mut PgConnection, facts: &Facts, min_samples: i64) -> Result<Option<f64>> {
    let column = if facts.price_usd.is_some() { "price_usd" } else { "price_cdf" };
    let sql = format!(
        r#"SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY {column})::float8, count(*)
           FROM listings
           WHERE city_id = $1 AND category_id = $2 AND listing_type = $3 AND status = 'LIVE'
             AND {column} IS NOT NULL AND {column} > 0 AND id <> $4"#
    );
    let row: (Option<f64>, i64) = sqlx::query_as(&sql)
    .bind(&facts.city_id)
    .bind(&facts.category_id)
    .bind(&facts.listing_type)
    .bind(&facts.id)
    .fetch_one(conn)
    .await?;
    Ok(if row.1 >= min_samples { row.0 } else { None })
}

pub async fn similar_title(conn: &mut PgConnection, facts: &Facts, title: &str, similarity: f64, same_owner: bool) -> Result<bool> {
    let found: bool = sqlx::query_scalar(
        r#"SELECT EXISTS (
               SELECT 1 FROM listing_translations t JOIN listings l ON l.id = t.listing_id
               WHERE l.id <> $1 AND l.city_id = $2 AND l.status IN ('PENDING', 'LIVE', 'PAUSED')
                 AND (l.owner_id = $3) = $4
                 AND similarity(lower(immutable_unaccent(t.title)), lower(immutable_unaccent($5))) >= $6)"#,
    )
    .bind(&facts.id)
    .bind(&facts.city_id)
    .bind(&facts.owner_id)
    .bind(same_owner)
    .bind(title)
    .bind(similarity as f32)
    .fetch_one(conn)
    .await?;
    Ok(found)
}

pub async fn shared_image(conn: &mut PgConnection, facts: &Facts) -> Result<bool> {
    let found: bool = sqlx::query_scalar(
        r#"SELECT EXISTS (
               SELECT 1 FROM listing_media m
               JOIN listing_media other ON other.content_hash = m.content_hash AND other.listing_id <> m.listing_id
               JOIN listings l ON l.id = other.listing_id
               WHERE m.listing_id = $1 AND m.content_hash IS NOT NULL
                 AND l.status IN ('PENDING', 'LIVE', 'PAUSED') AND l.owner_id <> $2)"#,
    )
    .bind(&facts.id)
    .bind(&facts.owner_id)
    .fetch_one(conn)
    .await?;
    Ok(found)
}

pub async fn shared_identifier(conn: &mut PgConnection, facts: &Facts, key: &str) -> Result<bool> {
    let value = facts.attributes.get(key).and_then(Value::as_str).map(|raw| raw.trim().to_uppercase());
    let Some(value) = value.filter(|raw| !raw.is_empty()) else { return Ok(false) };
    let found: bool = sqlx::query_scalar(
        r#"SELECT EXISTS (
               SELECT 1 FROM listings l
               WHERE l.id <> $1 AND l.attributes ? $2 AND upper(btrim(l.attributes ->> $2)) = $3
                 AND l.status IN ('PENDING', 'LIVE', 'PAUSED'))"#,
    )
    .bind(&facts.id)
    .bind(key)
    .bind(value)
    .fetch_one(conn)
    .await?;
    Ok(found)
}

pub async fn shared_coordinates(conn: &mut PgConnection, facts: &Facts) -> Result<bool> {
    if !facts.has_location {
        return Ok(false);
    }
    let found: bool = sqlx::query_scalar(
        r#"SELECT EXISTS (
               SELECT 1 FROM listings l, listings me
               WHERE me.id = $1 AND l.id <> me.id AND l.owner_id <> me.owner_id AND l.category_id = me.category_id
                 AND l.status IN ('PENDING', 'LIVE', 'PAUSED') AND l.location IS NOT NULL
                 AND ST_DWithin(l.location, me.location, 5))"#,
    )
    .bind(&facts.id)
    .fetch_one(conn)
    .await?;
    Ok(found)
}

pub async fn record(conn: &mut PgConnection, facts: &Facts, outcome: &str, flags: &[Flag]) -> Result<()> {
    let payload = serde_json::to_value(flags).unwrap_or(Value::Array(Vec::new()));
    sqlx::query("INSERT INTO moderation_checks (id, listing_id, owner_id, city_id, outcome, flags) VALUES ($1, $2, $3, $4, $5, $6)")
        .bind(kernel::ids::new_id("modchk"))
        .bind(&facts.id)
        .bind(&facts.owner_id)
        .bind(&facts.city_id)
        .bind(outcome)
        .bind(&payload)
        .execute(&mut *conn)
        .await?;
    sqlx::query("UPDATE listings SET moderation_flags = $2 WHERE id = $1")
        .bind(&facts.id)
        .bind(&payload)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn report_reason_applies(pool: &PgPool, listing_id: &str, code: &str) -> Result<bool> {
    let found: bool = sqlx::query_scalar(
        r#"SELECT EXISTS (
               SELECT 1 FROM report_reasons r
               WHERE r.code = $2 AND r.active
                 AND (r.category_path IS NULL OR EXISTS (
                     SELECT 1 FROM listings l JOIN categories c ON c.id = l.category_id
                     WHERE l.id = $1 AND (c.path = r.category_path OR c.path LIKE r.category_path || '/%'))))"#,
    )
    .bind(listing_id)
    .bind(code)
    .fetch_one(pool)
    .await?;
    Ok(found)
}

pub async fn report_reason_exists(pool: &PgPool, code: &str) -> Result<bool> {
    let found: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM report_reasons WHERE code = $1 AND active)")
        .bind(code)
        .fetch_one(pool)
        .await?;
    Ok(found)
}
