use std::collections::{HashMap, HashSet};

use kernel::error::Result;
use sqlx::PgPool;

use super::lang::pick;

pub type LabelMap = HashMap<(String, String), String>;

pub async fn resolve(pool: &PgPool, lang: &str, wanted: &HashSet<(String, String)>) -> Result<LabelMap> {
    if wanted.is_empty() {
        return Ok(HashMap::new());
    }
    let sets: Vec<String> = wanted.iter().map(|(set, _)| set.clone()).collect();
    let codes: Vec<String> = wanted.iter().map(|(_, code)| code.clone()).collect();
    let rows = sqlx::query_as::<_, (String, String, String, String)>(
        r#"SELECT s.key, o.code, t.locale, t.label
           FROM unnest($1::text[], $2::text[]) AS w(set_key, code)
           JOIN option_sets s ON s.key = w.set_key
           JOIN options o ON o.option_set_id = s.id AND o.code = w.code
           JOIN option_translations t ON t.option_id = o.id"#,
    )
    .bind(sets)
    .bind(codes)
    .fetch_all(pool)
    .await?;
    let mut grouped: HashMap<(String, String), HashMap<String, String>> = HashMap::new();
    for (set, code, locale, label) in rows {
        grouped.entry((set, code)).or_default().insert(locale, label);
    }
    Ok(grouped
        .into_iter()
        .filter_map(|(key, labels)| pick(&labels, lang).map(|label| (key, label)))
        .collect())
}
