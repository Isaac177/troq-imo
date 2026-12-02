use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use futures::future::join_all;
use kernel::error::Result;
use serde_json::Value;
use sqlx::PgPool;

use super::card_rows::CardRow;
use super::lang::pick;
use super::option_labels::{self, LabelMap};
use super::types::CardAttribute;
use crate::catalog::schema::AttributeSpec;
use crate::catalog::vocab::ValueType;
use crate::catalog::{load_unchecked, EffectiveSchema};

const MAX_CARD_ATTRIBUTES: usize = 3;
const MAX_MULTI_LABELS: usize = 3;
const MAX_TEXT: usize = 80;

fn card_specs(schema: &EffectiveSchema) -> Vec<&AttributeSpec> {
    let mut specs: Vec<&AttributeSpec> = schema
        .attributes
        .iter()
        .filter(|spec| spec.show_on_card && !spec.sensitive)
        .collect();
    specs.sort_by_key(|spec| (spec.card_position.unwrap_or(i16::MAX), spec.position));
    specs.truncate(MAX_CARD_ATTRIBUTES);
    specs
}

fn label_of(spec: &AttributeSpec, lang: &str) -> String {
    let texts: HashMap<String, String> = spec.labels.iter().map(|(locale, label)| (locale.clone(), label.label.clone())).collect();
    pick(&texts, lang).unwrap_or_else(|| spec.key.clone())
}

fn codes_of(spec: &AttributeSpec, value: &Value) -> Vec<String> {
    match (spec.value_type, value) {
        (ValueType::Choice, Value::String(code)) => vec![code.clone()],
        (ValueType::MultiChoice, Value::Array(items)) => items
            .iter()
            .filter_map(Value::as_str)
            .take(MAX_MULTI_LABELS)
            .map(str::to_string)
            .collect(),
        _ => Vec::new(),
    }
}

fn display(spec: &AttributeSpec, value: &Value, labels: &LabelMap, label: &str) -> Option<String> {
    match spec.value_type {
        ValueType::Choice | ValueType::MultiChoice => {
            let set = spec.option_set.clone()?;
            let names: Vec<String> = codes_of(spec, value)
                .into_iter()
                .map(|code| labels.get(&(set.clone(), code.clone())).cloned().unwrap_or(code))
                .collect();
            (!names.is_empty()).then(|| names.join(", "))
        }
        ValueType::Boolean => (value == &Value::Bool(true)).then(|| label.to_string()),
        ValueType::Text | ValueType::LongText | ValueType::Phone | ValueType::Url => {
            value.as_str().map(|text| text.chars().take(MAX_TEXT).collect())
        }
        _ => None,
    }
}

fn shown(spec: &AttributeSpec, value: &Value) -> bool {
    match value {
        Value::Null => false,
        Value::Bool(flag) => spec.value_type != ValueType::Boolean || *flag,
        Value::String(text) => !text.is_empty(),
        Value::Array(items) => !items.is_empty(),
        _ => true,
    }
}

pub fn render(rows: &[CardRow], schemas: &HashMap<String, Arc<EffectiveSchema>>, labels: &LabelMap, lang: &str) -> Vec<Vec<CardAttribute>> {
    rows.iter()
        .map(|row| {
            let Some(schema) = row.category_id.as_ref().and_then(|id| schemas.get(id)) else { return Vec::new() };
            card_specs(schema)
                .into_iter()
                .filter_map(|spec| {
                    let value = row.attributes.get(&spec.key)?;
                    if !shown(spec, value) {
                        return None;
                    }
                    let label = label_of(spec, lang);
                    Some(CardAttribute {
                        key: spec.key.clone(),
                        display: display(spec, value, labels, &label),
                        label,
                        value_type: spec.value_type.as_str().to_string(),
                        unit: spec.unit.clone(),
                        value: value.clone(),
                    })
                })
                .collect()
        })
        .collect()
}

fn wanted_labels(rows: &[CardRow], schemas: &HashMap<String, Arc<EffectiveSchema>>) -> HashSet<(String, String)> {
    let mut wanted = HashSet::new();
    for row in rows {
        let Some(schema) = row.category_id.as_ref().and_then(|id| schemas.get(id)) else { continue };
        for spec in card_specs(schema) {
            let (Some(set), Some(value)) = (spec.option_set.as_ref(), row.attributes.get(&spec.key)) else { continue };
            for code in codes_of(spec, value) {
                wanted.insert((set.clone(), code));
            }
        }
    }
    wanted
}

pub async fn build(pool: &PgPool, rows: &[CardRow], lang: &str) -> Result<Vec<Vec<CardAttribute>>> {
    let ids: HashSet<String> = rows.iter().filter_map(|row| row.category_id.clone()).collect();
    let loaded = join_all(ids.into_iter().map(|id| async move { (id.clone(), load_unchecked(pool, &id).await) })).await;
    let mut schemas: HashMap<String, Arc<EffectiveSchema>> = HashMap::new();
    for (id, schema) in loaded {
        match schema {
            Ok(schema) => {
                schemas.insert(id, schema);
            }
            Err(error) => tracing::warn!(category = %id, error = %error, "card schema unavailable"),
        }
    }
    let labels = option_labels::resolve(pool, lang, &wanted_labels(rows, &schemas)).await?;
    Ok(render(rows, &schemas, &labels, lang))
}
