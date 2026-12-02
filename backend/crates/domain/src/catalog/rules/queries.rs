use std::collections::HashMap;

use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{FromRow, PgConnection, PgPool};

use super::types::{RuleLabel, RuleRecord};
use crate::catalog::db::conflict_or;
use crate::catalog::messages::CATEGORY_RULE_TAKEN;

const COLUMNS: &str = "cr.id, cr.category_id, cr.rule_type, cr.locale, cr.value_text, cr.min_value, cr.max_value, \
    cr.action, cr.status, cr.position";

#[derive(Debug, FromRow)]
struct LeveledRule {
    #[sqlx(flatten)]
    record: RuleRecord,
    level: i16,
}

pub struct RuleFilter<'a> {
    pub rule_type: Option<&'a str>,
    pub status: Option<&'a str>,
    pub pattern: Option<&'a str>,
}

pub async fn list(pool: &PgPool, category_ids: &[String], filter: &RuleFilter<'_>, page: PageRequest) -> Result<(Vec<RuleRecord>, i64)> {
    const FILTER: &str = r#"WHERE cr.category_id = ANY($1)
        AND ($2::text IS NULL OR cr.rule_type = $2)
        AND ($3::text IS NULL OR cr.status = $3)
        AND ($4::text IS NULL OR cr.value_text ILIKE $4)"#;
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT count(*) FROM category_rules cr {FILTER}"))
        .bind(category_ids)
        .bind(filter.rule_type)
        .bind(filter.status)
        .bind(filter.pattern)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, RuleRecord>(&format!(
        "SELECT {COLUMNS} FROM category_rules cr JOIN categories c ON c.id = cr.category_id {FILTER} \
         ORDER BY c.level DESC, cr.rule_type, cr.position, cr.id LIMIT $5 OFFSET $6"
    ))
    .bind(category_ids)
    .bind(filter.rule_type)
    .bind(filter.status)
    .bind(filter.pattern)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn chain_records(pool: &PgPool, category_ids: &[String]) -> Result<Vec<(i16, Vec<RuleRecord>)>> {
    let rows = sqlx::query_as::<_, LeveledRule>(&format!(
        "SELECT {COLUMNS}, c.level FROM category_rules cr JOIN categories c ON c.id = cr.category_id WHERE cr.category_id = ANY($1)"
    ))
    .bind(category_ids)
    .fetch_all(pool)
    .await?;
    let mut grouped: HashMap<i16, Vec<RuleRecord>> = HashMap::new();
    for row in rows {
        grouped.entry(row.level).or_default().push(row.record);
    }
    Ok(grouped.into_iter().collect())
}

pub async fn find(conn: &mut PgConnection, id: &str, lock: bool) -> Result<Option<RuleRecord>> {
    let suffix = if lock { " FOR UPDATE" } else { "" };
    let row = sqlx::query_as::<_, RuleRecord>(&format!("SELECT {COLUMNS} FROM category_rules cr WHERE cr.id = $1{suffix}"))
        .bind(id)
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn labels(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, Vec<RuleLabel>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT rule_id, locale, label FROM category_rule_translations WHERE rule_id = ANY($1) ORDER BY locale",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut map: HashMap<String, Vec<RuleLabel>> = HashMap::new();
    for (id, locale, label) in rows {
        map.entry(id).or_default().push(RuleLabel { locale, label });
    }
    Ok(map)
}

pub async fn insert(conn: &mut PgConnection, record: &RuleRecord) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO category_rules (id, category_id, rule_type, locale, value_text, min_value, max_value, action, status, position)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)"#,
    )
    .bind(&record.id)
    .bind(&record.category_id)
    .bind(&record.rule_type)
    .bind(&record.locale)
    .bind(&record.value_text)
    .bind(record.min_value)
    .bind(record.max_value)
    .bind(&record.action)
    .bind(&record.status)
    .bind(record.position)
    .execute(conn)
    .await
    .map_err(|error| conflict_or(error, CATEGORY_RULE_TAKEN))?;
    Ok(())
}

pub async fn update(conn: &mut PgConnection, record: &RuleRecord) -> Result<()> {
    sqlx::query(
        r#"UPDATE category_rules SET value_text = $2, min_value = $3, max_value = $4, action = $5, status = $6,
               position = $7, updated_at = now() WHERE id = $1"#,
    )
    .bind(&record.id)
    .bind(&record.value_text)
    .bind(record.min_value)
    .bind(record.max_value)
    .bind(&record.action)
    .bind(&record.status)
    .bind(record.position)
    .execute(conn)
    .await
    .map_err(|error| conflict_or(error, CATEGORY_RULE_TAKEN))?;
    Ok(())
}

pub async fn delete(conn: &mut PgConnection, id: &str) -> Result<()> {
    sqlx::query("DELETE FROM category_rules WHERE id = $1").bind(id).execute(conn).await?;
    Ok(())
}

pub async fn upsert_labels(conn: &mut PgConnection, rule_id: &str, items: &[RuleLabel]) -> Result<()> {
    for item in items {
        sqlx::query(
            r#"INSERT INTO category_rule_translations (rule_id, locale, label) VALUES ($1, $2, $3)
               ON CONFLICT (rule_id, locale) DO UPDATE SET label = EXCLUDED.label"#,
        )
        .bind(rule_id)
        .bind(&item.locale)
        .bind(item.label.trim())
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

pub async fn category_exists(conn: &mut PgConnection, id: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM categories WHERE id = $1)")
        .bind(id)
        .fetch_one(conn)
        .await?;
    Ok(found)
}
