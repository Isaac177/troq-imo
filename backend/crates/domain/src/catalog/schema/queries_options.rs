use std::collections::HashMap;

use kernel::error::Result;
use serde_json::Value;
use sqlx::{FromRow, PgPool};

#[derive(Debug, Clone, FromRow)]
pub struct OptionRecord {
    pub id: String,
    pub set_key: String,
    pub code: String,
    pub parent_code: Option<String>,
    pub position: i32,
    pub meta: Value,
}

pub async fn records(pool: &PgPool, set_keys: &[String]) -> Result<Vec<OptionRecord>> {
    let rows = sqlx::query_as::<_, OptionRecord>(
        r#"SELECT o.id, s.key AS set_key, o.code, p.code AS parent_code, o.position, o.meta
           FROM options o
           JOIN option_sets s ON s.id = o.option_set_id
           LEFT JOIN options p ON p.id = o.parent_option_id
           WHERE s.key = ANY($1) AND s.status = 'ACTIVE' AND o.status = 'ACTIVE'
           ORDER BY s.key, o.position, o.code"#,
    )
    .bind(set_keys)
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn labels(pool: &PgPool, option_ids: &[String]) -> Result<HashMap<String, HashMap<String, String>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT option_id, locale, label FROM option_translations WHERE option_id = ANY($1)",
    )
    .bind(option_ids)
    .fetch_all(pool)
    .await?;
    let mut labels: HashMap<String, HashMap<String, String>> = HashMap::new();
    for (id, locale, label) in rows {
        labels.entry(id).or_default().insert(locale, label);
    }
    Ok(labels)
}
