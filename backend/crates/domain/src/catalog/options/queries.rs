use std::collections::HashMap;

use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::{FromRow, PgConnection, PgPool};

use super::types::{AdminOptionSetItem, OptionLabel};
use crate::catalog::db::conflict_or;
use crate::catalog::messages::{OPTION_CODE_TAKEN, OPTION_SET_KEY_TAKEN};

#[derive(Debug, FromRow)]
pub struct PublicOptionRow {
    pub code: String,
    pub parent_code: Option<String>,
    pub position: i32,
    pub meta: Value,
    pub label: String,
}

pub async fn public_options(
    pool: &PgPool,
    set_key: &str,
    lang: &str,
    parent: Option<&str>,
    pattern: Option<&str>,
    page: PageRequest,
) -> Result<(Vec<PublicOptionRow>, i64)> {
    const FROM: &str = r#"FROM options o
        JOIN option_sets s ON s.id = o.option_set_id
        LEFT JOIN options p ON p.id = o.parent_option_id
        WHERE s.key = $1 AND s.status = 'ACTIVE' AND o.status = 'ACTIVE'
          AND ($2::text IS NULL OR p.code = $2)
          AND ($3::text IS NULL OR o.code ILIKE $3 OR EXISTS (
              SELECT 1 FROM option_translations t WHERE t.option_id = o.id AND t.label ILIKE $3))"#;
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT count(*) {FROM}"))
        .bind(set_key)
        .bind(parent)
        .bind(pattern)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, PublicOptionRow>(&format!(
        r#"SELECT o.code, p.code AS parent_code, o.position, o.meta,
               COALESCE(
                   (SELECT t.label FROM option_translations t WHERE t.option_id = o.id AND t.locale = $4),
                   (SELECT t.label FROM option_translations t WHERE t.option_id = o.id AND t.locale = 'en'),
                   o.code) AS label
           {FROM}
           ORDER BY o.position, o.code LIMIT $5 OFFSET $6"#
    ))
    .bind(set_key)
    .bind(parent)
    .bind(pattern)
    .bind(lang)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn set_exists(pool: &PgPool, set_key: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM option_sets WHERE key = $1 AND status = 'ACTIVE')")
        .bind(set_key)
        .fetch_one(pool)
        .await?;
    Ok(found)
}

pub async fn list_sets(pool: &PgPool, status: Option<&str>, pattern: Option<&str>, page: PageRequest) -> Result<(Vec<AdminOptionSetItem>, i64)> {
    const FILTER: &str = "WHERE ($1::text IS NULL OR s.status = $1) AND ($2::text IS NULL OR s.key ILIKE $2)";
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT count(*) FROM option_sets s {FILTER}"))
        .bind(status)
        .bind(pattern)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, (String, String, String, i32, i64)>(&format!(
        r#"SELECT s.id, s.key, s.status, s.version, (SELECT count(*) FROM options o WHERE o.option_set_id = s.id)
           FROM option_sets s {FILTER} ORDER BY s.key LIMIT $3 OFFSET $4"#
    ))
    .bind(status)
    .bind(pattern)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    let items = rows
        .into_iter()
        .map(|(id, key, status, version, option_count)| AdminOptionSetItem { id, key, status, version, option_count })
        .collect();
    Ok((items, total))
}

pub async fn find_set(conn: &mut PgConnection, key: &str, lock: bool) -> Result<Option<AdminOptionSetItem>> {
    let suffix = if lock { " FOR UPDATE OF s" } else { "" };
    let row = sqlx::query_as::<_, (String, String, String, i32, i64)>(&format!(
        r#"SELECT s.id, s.key, s.status, s.version, (SELECT count(*) FROM options o WHERE o.option_set_id = s.id)
           FROM option_sets s WHERE s.key = $1{suffix}"#
    ))
    .bind(key)
    .fetch_optional(conn)
    .await?;
    Ok(row.map(|(id, key, status, version, option_count)| AdminOptionSetItem { id, key, status, version, option_count }))
}

pub async fn insert_set(conn: &mut PgConnection, id: &str, key: &str) -> Result<()> {
    sqlx::query("INSERT INTO option_sets (id, key) VALUES ($1, $2)")
        .bind(id)
        .bind(key)
        .execute(conn)
        .await
        .map_err(|error| conflict_or(error, OPTION_SET_KEY_TAKEN))?;
    Ok(())
}

pub async fn update_set(conn: &mut PgConnection, id: &str, status: &str, expected_version: i32) -> Result<u64> {
    let result = sqlx::query("UPDATE option_sets SET status = $2, version = version + 1, updated_at = now() WHERE id = $1 AND version = $3")
        .bind(id)
        .bind(status)
        .bind(expected_version)
        .execute(conn)
        .await?;
    Ok(result.rows_affected())
}

pub async fn touch_set(conn: &mut PgConnection, set_id: &str) -> Result<()> {
    sqlx::query("UPDATE option_sets SET version = version + 1, updated_at = now() WHERE id = $1")
        .bind(set_id)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn labels_for(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, Vec<OptionLabel>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT option_id, locale, label FROM option_translations WHERE option_id = ANY($1) ORDER BY locale",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut map: HashMap<String, Vec<OptionLabel>> = HashMap::new();
    for (id, locale, label) in rows {
        map.entry(id).or_default().push(OptionLabel { locale, label });
    }
    Ok(map)
}

pub async fn upsert_labels(conn: &mut PgConnection, option_id: &str, labels: &[OptionLabel]) -> Result<()> {
    for item in labels {
        sqlx::query(
            r#"INSERT INTO option_translations (option_id, locale, label) VALUES ($1, $2, $3)
               ON CONFLICT (option_id, locale) DO UPDATE SET label = EXCLUDED.label"#,
        )
        .bind(option_id)
        .bind(&item.locale)
        .bind(item.label.trim())
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

pub fn duplicate(error: sqlx::Error) -> kernel::error::Error {
    conflict_or(error, OPTION_CODE_TAKEN)
}
