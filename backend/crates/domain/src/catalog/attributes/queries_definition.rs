use std::collections::HashMap;

use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool};

use super::record::{DefinitionRecord, COLUMNS};
use super::types_definition::AttributeTranslation;
use crate::catalog::db::conflict_or;
use crate::catalog::messages::ATTRIBUTE_KEY_TAKEN;

const FROM: &str = "FROM attribute_definitions ad LEFT JOIN option_sets os ON os.id = ad.option_set_id";

const FILTER: &str = "WHERE ($1::text IS NULL OR ad.group_key = $1)
    AND ($2::text IS NULL OR ad.value_type = $2)
    AND ($3::text IS NULL OR ad.status = $3)
    AND ($4::text IS NULL OR ad.key ILIKE $4 OR EXISTS (
        SELECT 1 FROM attribute_translations t WHERE t.attribute_id = ad.id AND t.label ILIKE $4))";

pub struct DefinitionFilter<'a> {
    pub group_key: Option<&'a str>,
    pub value_type: Option<&'a str>,
    pub status: Option<&'a str>,
    pub pattern: Option<&'a str>,
}

pub async fn list(pool: &PgPool, filter: &DefinitionFilter<'_>, page: PageRequest) -> Result<(Vec<DefinitionRecord>, i64)> {
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT count(*) {FROM} {FILTER}"))
        .bind(filter.group_key)
        .bind(filter.value_type)
        .bind(filter.status)
        .bind(filter.pattern)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, DefinitionRecord>(&format!(
        "SELECT {COLUMNS} {FROM} {FILTER} ORDER BY ad.group_key, ad.position, ad.key LIMIT $5 OFFSET $6"
    ))
    .bind(filter.group_key)
    .bind(filter.value_type)
    .bind(filter.status)
    .bind(filter.pattern)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn find(conn: &mut PgConnection, id: &str, lock: bool) -> Result<Option<DefinitionRecord>> {
    let suffix = if lock { " FOR UPDATE OF ad" } else { "" };
    let row = sqlx::query_as::<_, DefinitionRecord>(&format!("SELECT {COLUMNS} {FROM} WHERE ad.id = $1{suffix}"))
        .bind(id)
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn labels(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, HashMap<String, String>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT attribute_id, locale, label FROM attribute_translations WHERE attribute_id = ANY($1)",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut labels: HashMap<String, HashMap<String, String>> = HashMap::new();
    for (id, locale, label) in rows {
        labels.entry(id).or_default().insert(locale, label);
    }
    Ok(labels)
}

pub async fn translations(pool: &PgPool, id: &str) -> Result<Vec<AttributeTranslation>> {
    let rows = sqlx::query_as::<_, (String, String, Option<String>)>(
        "SELECT locale, label, help FROM attribute_translations WHERE attribute_id = $1 ORDER BY locale",
    )
    .bind(id)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().map(|(locale, label, help)| AttributeTranslation { locale, label, help }).collect())
}

pub async fn mount_count(pool: &PgPool, id: &str) -> Result<i64> {
    let count = sqlx::query_scalar::<_, i64>("SELECT count(*) FROM category_attributes WHERE attribute_id = $1")
        .bind(id)
        .fetch_one(pool)
        .await?;
    Ok(count)
}

pub async fn insert(conn: &mut PgConnection, record: &DefinitionRecord) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO attribute_definitions (id, key, group_key, value_type, unit, option_set_id, depends_on_key,
               min_value, max_value, step_value, max_length, pattern, filterable, searchable_weight, sortable,
               sensitive, fact, ai_hint, position)
           VALUES ($1, $2, $3, $4, $5, (SELECT id FROM option_sets WHERE key = $6), $7, $8, $9, $10, $11, $12, $13,
               $14, $15, $16, $17, $18, $19)"#,
    )
    .bind(&record.id)
    .bind(&record.key)
    .bind(&record.group_key)
    .bind(&record.value_type)
    .bind(&record.unit)
    .bind(&record.option_set_key)
    .bind(&record.depends_on_key)
    .bind(record.min_value)
    .bind(record.max_value)
    .bind(record.step_value)
    .bind(record.max_length)
    .bind(&record.pattern)
    .bind(&record.filterable)
    .bind(record.searchable_weight)
    .bind(record.sortable)
    .bind(record.sensitive)
    .bind(record.fact)
    .bind(&record.ai_hint)
    .bind(record.position)
    .execute(conn)
    .await
    .map_err(|error| conflict_or(error, ATTRIBUTE_KEY_TAKEN))?;
    Ok(())
}

pub async fn update(conn: &mut PgConnection, record: &DefinitionRecord, expected_version: i32) -> Result<u64> {
    let result = sqlx::query(
        r#"UPDATE attribute_definitions SET group_key = $3, unit = $4, option_set_id = (SELECT id FROM option_sets WHERE key = $5),
               depends_on_key = $6, min_value = $7, max_value = $8, step_value = $9, max_length = $10, pattern = $11,
               filterable = $12, searchable_weight = $13, sortable = $14, sensitive = $15, fact = $16, ai_hint = $17,
               position = $18, status = $19, version = version + 1, updated_at = now()
           WHERE id = $1 AND version = $2"#,
    )
    .bind(&record.id)
    .bind(expected_version)
    .bind(&record.group_key)
    .bind(&record.unit)
    .bind(&record.option_set_key)
    .bind(&record.depends_on_key)
    .bind(record.min_value)
    .bind(record.max_value)
    .bind(record.step_value)
    .bind(record.max_length)
    .bind(&record.pattern)
    .bind(&record.filterable)
    .bind(record.searchable_weight)
    .bind(record.sortable)
    .bind(record.sensitive)
    .bind(record.fact)
    .bind(&record.ai_hint)
    .bind(record.position)
    .bind(&record.status)
    .execute(conn)
    .await?;
    Ok(result.rows_affected())
}

pub async fn upsert_translations(conn: &mut PgConnection, id: &str, items: &[AttributeTranslation]) -> Result<()> {
    for item in items {
        sqlx::query(
            r#"INSERT INTO attribute_translations (attribute_id, locale, label, help) VALUES ($1, $2, $3, $4)
               ON CONFLICT (attribute_id, locale) DO UPDATE SET label = EXCLUDED.label, help = EXCLUDED.help"#,
        )
        .bind(id)
        .bind(&item.locale)
        .bind(item.label.trim())
        .bind(&item.help)
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

pub async fn group_exists(conn: &mut PgConnection, key: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM attribute_groups WHERE key = $1 AND status = 'ACTIVE')")
        .bind(key)
        .fetch_one(conn)
        .await?;
    Ok(found)
}

pub async fn option_set_exists(conn: &mut PgConnection, key: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM option_sets WHERE key = $1 AND status = 'ACTIVE')")
        .bind(key)
        .fetch_one(conn)
        .await?;
    Ok(found)
}

pub async fn value_type_of(conn: &mut PgConnection, key: &str) -> Result<Option<String>> {
    let value_type = sqlx::query_scalar::<_, String>("SELECT value_type FROM attribute_definitions WHERE key = $1")
        .bind(key)
        .fetch_optional(conn)
        .await?;
    Ok(value_type)
}
