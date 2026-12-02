use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool};

use super::record_mount::MountRecord;
use crate::catalog::db::conflict_or;
use crate::catalog::messages::ATTRIBUTE_MOUNT_TAKEN;

const SELECT: &str = r#"SELECT ca.id, ca.category_id, ad.key AS attribute_key, ad.value_type AS attribute_type, ca.group_key,
        COALESCE(
            (SELECT t.label FROM attribute_translations t WHERE t.attribute_id = ca.attribute_id AND t.locale = $2),
            (SELECT t.label FROM attribute_translations t WHERE t.attribute_id = ca.attribute_id AND t.locale = 'en'),
            (SELECT t.label FROM attribute_group_translations t JOIN attribute_groups g ON g.id = t.group_id
                WHERE g.key = ca.group_key AND t.locale = $2),
            (SELECT t.label FROM attribute_group_translations t JOIN attribute_groups g ON g.id = t.group_id
                WHERE g.key = ca.group_key AND t.locale = 'en'),
            ad.key, ca.group_key, ''
        ) AS label,
        ca.position, ca.required, ca.show_on_card, ca.card_position, ca.show_on_detail, ca.filter_position,
        ca.excluded, ca.overrides
    FROM category_attributes ca
    LEFT JOIN attribute_definitions ad ON ad.id = ca.attribute_id"#;

pub async fn list(pool: &PgPool, category_id: &str, lang: &str, page: PageRequest) -> Result<(Vec<MountRecord>, i64)> {
    let total = sqlx::query_scalar::<_, i64>("SELECT count(*) FROM category_attributes WHERE category_id = $1")
        .bind(category_id)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, MountRecord>(&format!("{SELECT} WHERE ca.category_id = $1 ORDER BY ca.position, ca.id LIMIT $3 OFFSET $4"))
        .bind(category_id)
        .bind(lang)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn find(conn: &mut PgConnection, id: &str, lock: bool) -> Result<Option<MountRecord>> {
    let suffix = if lock { " FOR UPDATE OF ca" } else { "" };
    let row = sqlx::query_as::<_, MountRecord>(&format!("{SELECT} WHERE ca.id = $1{suffix}"))
        .bind(id)
        .bind("en")
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn category_exists(conn: &mut PgConnection, id: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM categories WHERE id = $1 AND status <> 'RETIRED')")
        .bind(id)
        .fetch_one(conn)
        .await?;
    Ok(found)
}

pub async fn attribute_type(conn: &mut PgConnection, key: &str) -> Result<Option<String>> {
    let found = sqlx::query_scalar::<_, String>("SELECT value_type FROM attribute_definitions WHERE key = $1 AND status = 'ACTIVE'")
        .bind(key)
        .fetch_optional(conn)
        .await?;
    Ok(found)
}

pub async fn insert(conn: &mut PgConnection, record: &MountRecord) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO category_attributes (id, category_id, attribute_id, group_key, position, required, show_on_card,
               card_position, show_on_detail, filter_position, excluded, overrides)
           VALUES ($1, $2, (SELECT id FROM attribute_definitions WHERE key = $3), $4, $5, $6, $7, $8, $9, $10, $11, $12)"#,
    )
    .bind(&record.id)
    .bind(&record.category_id)
    .bind(&record.attribute_key)
    .bind(&record.group_key)
    .bind(record.position)
    .bind(&record.required)
    .bind(record.show_on_card)
    .bind(record.card_position)
    .bind(record.show_on_detail)
    .bind(record.filter_position)
    .bind(record.excluded)
    .bind(&record.overrides)
    .execute(conn)
    .await
    .map_err(|error| conflict_or(error, ATTRIBUTE_MOUNT_TAKEN))?;
    Ok(())
}

pub async fn update(conn: &mut PgConnection, record: &MountRecord) -> Result<()> {
    sqlx::query(
        r#"UPDATE category_attributes SET position = $2, required = $3, show_on_card = $4, card_position = $5,
               show_on_detail = $6, filter_position = $7, excluded = $8, overrides = $9, updated_at = now()
           WHERE id = $1"#,
    )
    .bind(&record.id)
    .bind(record.position)
    .bind(&record.required)
    .bind(record.show_on_card)
    .bind(record.card_position)
    .bind(record.show_on_detail)
    .bind(record.filter_position)
    .bind(record.excluded)
    .bind(&record.overrides)
    .execute(conn)
    .await?;
    Ok(())
}

pub async fn delete(conn: &mut PgConnection, id: &str) -> Result<()> {
    sqlx::query("DELETE FROM category_attributes WHERE id = $1").bind(id).execute(conn).await?;
    Ok(())
}

pub async fn card_count(conn: &mut PgConnection, category_id: &str) -> Result<i64> {
    let count = sqlx::query_scalar::<_, i64>(
        "SELECT count(*) FROM category_attributes WHERE category_id = $1 AND show_on_card AND NOT excluded",
    )
    .bind(category_id)
    .fetch_one(conn)
    .await?;
    Ok(count)
}
