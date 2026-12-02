use std::collections::HashMap;

use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::{FromRow, PgConnection, PgPool};

use super::queries::duplicate;

#[derive(Debug, Clone, FromRow)]
pub struct OptionRow {
    pub id: String,
    pub set_id: String,
    pub set_key: String,
    pub code: String,
    pub parent_set_key: Option<String>,
    pub parent_code: Option<String>,
    pub position: i32,
    pub status: String,
    pub meta: Value,
    pub label: String,
}

fn select(lang_param: &str) -> String {
    format!(
        r#"SELECT o.id, s.id AS set_id, s.key AS set_key, o.code, ps.key AS parent_set_key, p.code AS parent_code,
        o.position, o.status, o.meta,
        COALESCE(
            (SELECT t.label FROM option_translations t WHERE t.option_id = o.id AND t.locale = {lang_param}),
            (SELECT t.label FROM option_translations t WHERE t.option_id = o.id AND t.locale = 'en'),
            o.code) AS label
    FROM options o
    JOIN option_sets s ON s.id = o.option_set_id
    LEFT JOIN options p ON p.id = o.parent_option_id
    LEFT JOIN option_sets ps ON ps.id = p.option_set_id"#
    )
}

pub async fn list(
    pool: &PgPool,
    set_key: &str,
    lang: &str,
    parent: Option<&str>,
    pattern: Option<&str>,
    status: Option<&str>,
    page: PageRequest,
) -> Result<(Vec<OptionRow>, i64)> {
    const FILTER: &str = r#"WHERE s.key = $1 AND ($2::text IS NULL OR p.code = $2)
        AND ($4::text IS NULL OR o.status = $4)
        AND ($3::text IS NULL OR o.code ILIKE $3 OR EXISTS (
            SELECT 1 FROM option_translations t WHERE t.option_id = o.id AND t.label ILIKE $3))"#;
    let total = sqlx::query_scalar::<_, i64>(&format!(
        "SELECT count(*) FROM options o JOIN option_sets s ON s.id = o.option_set_id LEFT JOIN options p ON p.id = o.parent_option_id {FILTER}"
    ))
    .bind(set_key)
    .bind(parent)
    .bind(pattern)
    .bind(status)
    .fetch_one(pool)
    .await?;
    let rows = sqlx::query_as::<_, OptionRow>(&format!("{} {FILTER} ORDER BY o.position, o.code LIMIT $6 OFFSET $7", select("$5")))
        .bind(set_key)
        .bind(parent)
        .bind(pattern)
        .bind(status)
        .bind(lang)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn find(conn: &mut PgConnection, id: &str, lock: bool) -> Result<Option<OptionRow>> {
    let suffix = if lock { " FOR UPDATE OF o" } else { "" };
    let row = sqlx::query_as::<_, OptionRow>(&format!("{} WHERE o.id = $1{suffix}", select("$2")))
        .bind(id)
        .bind("en")
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn resolve_parent(conn: &mut PgConnection, set_key: &str, code: &str) -> Result<Option<String>> {
    let id = sqlx::query_scalar::<_, String>(
        "SELECT o.id FROM options o JOIN option_sets s ON s.id = o.option_set_id WHERE s.key = $1 AND o.code = $2",
    )
    .bind(set_key)
    .bind(code)
    .fetch_optional(conn)
    .await?;
    Ok(id)
}

pub async fn existing(conn: &mut PgConnection, set_id: &str, codes: &[String]) -> Result<HashMap<String, String>> {
    let rows = sqlx::query_as::<_, (String, String)>("SELECT code, id FROM options WHERE option_set_id = $1 AND code = ANY($2)")
        .bind(set_id)
        .bind(codes)
        .fetch_all(conn)
        .await?;
    Ok(rows.into_iter().collect())
}

pub async fn insert(conn: &mut PgConnection, id: &str, set_id: &str, parent_id: Option<&str>, code: &str, position: i32, meta: &Value) -> Result<()> {
    sqlx::query("INSERT INTO options (id, option_set_id, parent_option_id, code, position, meta) VALUES ($1, $2, $3, $4, $5, $6)")
        .bind(id)
        .bind(set_id)
        .bind(parent_id)
        .bind(code)
        .bind(position)
        .bind(meta)
        .execute(conn)
        .await
        .map_err(duplicate)?;
    Ok(())
}

pub async fn update(conn: &mut PgConnection, id: &str, parent_id: Option<&str>, position: i32, status: &str, meta: &Value) -> Result<()> {
    sqlx::query("UPDATE options SET parent_option_id = $2, position = $3, status = $4, meta = $5, updated_at = now() WHERE id = $1")
        .bind(id)
        .bind(parent_id)
        .bind(position)
        .bind(status)
        .bind(meta)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn parent_id_of(conn: &mut PgConnection, id: &str) -> Result<Option<String>> {
    let parent = sqlx::query_scalar::<_, Option<String>>("SELECT parent_option_id FROM options WHERE id = $1")
        .bind(id)
        .fetch_optional(conn)
        .await?;
    Ok(parent.flatten())
}
