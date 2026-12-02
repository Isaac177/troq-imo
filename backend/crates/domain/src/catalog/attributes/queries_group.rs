use std::collections::HashMap;

use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{FromRow, PgConnection, PgPool};

use super::types_group::GroupTranslation;
use crate::catalog::db::conflict_or;
use crate::catalog::messages::ATTRIBUTE_GROUP_KEY_TAKEN;

#[derive(Debug, Clone, FromRow)]
pub struct GroupRecord {
    pub id: String,
    pub key: String,
    pub position: i32,
    pub status: String,
}

const FILTER: &str = "WHERE ($1::text IS NULL OR g.key ILIKE $1 OR EXISTS (
    SELECT 1 FROM attribute_group_translations t WHERE t.group_id = g.id AND t.label ILIKE $1))";

pub async fn list(pool: &PgPool, pattern: Option<&str>, page: PageRequest) -> Result<(Vec<GroupRecord>, i64)> {
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT count(*) FROM attribute_groups g {FILTER}"))
        .bind(pattern)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, GroupRecord>(&format!(
        "SELECT g.id, g.key, g.position, g.status FROM attribute_groups g {FILTER} ORDER BY g.position, g.key LIMIT $2 OFFSET $3"
    ))
    .bind(pattern)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn find(conn: &mut PgConnection, id: &str, lock: bool) -> Result<Option<GroupRecord>> {
    let suffix = if lock { " FOR UPDATE" } else { "" };
    let row = sqlx::query_as::<_, GroupRecord>(&format!("SELECT id, key, position, status FROM attribute_groups WHERE id = $1{suffix}"))
        .bind(id)
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn translations(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, Vec<GroupTranslation>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT group_id, locale, label FROM attribute_group_translations WHERE group_id = ANY($1) ORDER BY locale",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut map: HashMap<String, Vec<GroupTranslation>> = HashMap::new();
    for (id, locale, label) in rows {
        map.entry(id).or_default().push(GroupTranslation { locale, label });
    }
    Ok(map)
}

pub async fn insert(conn: &mut PgConnection, id: &str, key: &str, position: i32) -> Result<()> {
    sqlx::query("INSERT INTO attribute_groups (id, key, position) VALUES ($1, $2, $3)")
        .bind(id)
        .bind(key)
        .bind(position)
        .execute(conn)
        .await
        .map_err(|error| conflict_or(error, ATTRIBUTE_GROUP_KEY_TAKEN))?;
    Ok(())
}

pub async fn update(conn: &mut PgConnection, id: &str, position: i32, status: &str) -> Result<()> {
    sqlx::query("UPDATE attribute_groups SET position = $2, status = $3, updated_at = now() WHERE id = $1")
        .bind(id)
        .bind(position)
        .bind(status)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn upsert_translations(conn: &mut PgConnection, id: &str, items: &[GroupTranslation]) -> Result<()> {
    for item in items {
        sqlx::query(
            r#"INSERT INTO attribute_group_translations (group_id, locale, label) VALUES ($1, $2, $3)
               ON CONFLICT (group_id, locale) DO UPDATE SET label = EXCLUDED.label"#,
        )
        .bind(id)
        .bind(&item.locale)
        .bind(item.label.trim())
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}
