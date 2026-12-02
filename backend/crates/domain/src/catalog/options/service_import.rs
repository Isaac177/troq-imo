use std::collections::HashMap;

use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::permissions::names::OPTIONS_WRITE;
use serde_json::json;
use sqlx::PgPool;

use super::import;
use super::queries::{self, upsert_labels};
use super::queries_option as rows;
use super::types::{ImportOptionsInput, ImportResult, OptionLabel};
use super::validators;
use crate::catalog::messages::{OPTION_NOT_FOUND, OPTION_SET_NOT_FOUND};

pub async fn run(pool: &PgPool, actor: &Actor, set_key: &str, input: ImportOptionsInput) -> Result<ImportResult> {
    actor.require_platform(OPTIONS_WRITE)?;
    actor.ensure_writable()?;
    validators::import_rows(&input.rows)?;
    let same_set = input.parent_set_key.as_deref().map_or(true, |key| key == set_key);
    let sequence = import::order(&input.rows, same_set)?;
    let mut tx = pool.begin().await?;
    let set = queries::find_set(&mut tx, set_key, true).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))?;
    let outside = import::outside_parents(&input.rows, same_set);
    let mut outside_ids: HashMap<String, String> = HashMap::new();
    if !outside.is_empty() {
        let parent_key = input.parent_set_key.as_deref().unwrap_or(set_key);
        let parent_set = queries::find_set(&mut tx, parent_key, false).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))?;
        outside_ids = rows::existing(&mut tx, &parent_set.id, &outside).await?;
        if let Some(missing) = outside.iter().find(|code| !outside_ids.contains_key(*code)) {
            return Err(Error::not_found(OPTION_NOT_FOUND).with_params(json!({ "code": missing })));
        }
    }
    let codes: Vec<String> = input.rows.iter().map(|row| row.code.clone()).collect();
    let existing = rows::existing(&mut tx, &set.id, &codes).await?;
    let mut ids: HashMap<String, String> = codes
        .iter()
        .map(|code| (code.clone(), existing.get(code).cloned().unwrap_or_else(|| new_id("opt"))))
        .collect();
    let (mut created, mut updated) = (0_i64, 0_i64);
    for index in sequence {
        let row = &input.rows[index];
        let id = ids.remove(&row.code).unwrap_or_else(|| new_id("opt"));
        let parent = row.parent_code.as_deref().and_then(|code| {
            if same_set {
                ids.get(code).or_else(|| outside_ids.get(code)).cloned().or_else(|| existing.get(code).cloned())
            } else {
                outside_ids.get(code).cloned()
            }
        });
        let position = row.position.unwrap_or((index as i32 + 1) * 10);
        let meta = validators::meta(row.meta.as_ref())?;
        if existing.contains_key(&row.code) {
            rows::update(&mut tx, &id, parent.as_deref(), position, "ACTIVE", &meta).await?;
            updated += 1;
        } else {
            rows::insert(&mut tx, &id, &set.id, parent.as_deref(), &row.code, position, &meta).await?;
            created += 1;
        }
        ids.insert(row.code.clone(), id.clone());
        let labels: Vec<OptionLabel> = row.labels.iter().map(|(locale, label)| OptionLabel { locale: locale.clone(), label: label.clone() }).collect();
        upsert_labels(&mut tx, &id, &labels).await?;
    }
    queries::touch_set(&mut tx, &set.id).await?;
    let entry = AuditEntry { action: "option.import", resource_type: "option_set", resource_id: &set.id, reason: None, change: json!({ "set": set_key, "created": created, "updated": updated }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    Ok(ImportResult { created, updated })
}
