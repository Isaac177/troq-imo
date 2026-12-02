use std::collections::HashMap;

use serde_json::Value;

use super::types::{AttributeSpec, Label};
use crate::catalog::vocab::{Filterable, Required, ValueType};

#[derive(Debug, Clone, Default)]
pub struct Overrides {
    pub option_set: Option<String>,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub label: Option<HashMap<String, String>>,
}

impl Overrides {
    pub fn from_json(value: &Value) -> Self {
        let Some(object) = value.as_object() else { return Self::default() };
        Self {
            option_set: object.get("optionSet").and_then(Value::as_str).map(str::to_string),
            min: object.get("min").and_then(Value::as_f64),
            max: object.get("max").and_then(Value::as_f64),
            label: object.get("label").and_then(Value::as_object).map(|labels| {
                labels
                    .iter()
                    .filter_map(|(locale, text)| text.as_str().map(|text| (locale.clone(), text.to_string())))
                    .collect()
            }),
        }
    }
}

#[derive(Debug, Clone)]
pub struct MountRow {
    pub depth: i16,
    pub attribute_key: Option<String>,
    pub group_key: Option<String>,
    pub position: i32,
    pub required: Required,
    pub show_on_card: bool,
    pub card_position: Option<i16>,
    pub show_on_detail: bool,
    pub filter_position: Option<i32>,
    pub excluded: bool,
    pub overrides: Overrides,
}

#[derive(Debug, Clone)]
pub struct DefinitionRow {
    pub key: String,
    pub group_key: String,
    pub value_type: ValueType,
    pub unit: Option<String>,
    pub option_set: Option<String>,
    pub depends_on_key: Option<String>,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub filterable: Filterable,
    pub searchable_weight: i16,
    pub sortable: bool,
    pub sensitive: bool,
    pub fact: bool,
    pub ai_hint: Option<String>,
    pub position: i32,
    pub version: i32,
    pub labels: HashMap<String, Label>,
}

struct Picked<'a> {
    mount: &'a MountRow,
    def: &'a DefinitionRow,
}

const CARD_LIMIT: usize = 3;

pub fn resolve(mounts: &[MountRow], defs: &HashMap<String, DefinitionRow>) -> Vec<AttributeSpec> {
    let mut members: HashMap<&str, Vec<&DefinitionRow>> = HashMap::new();
    for def in defs.values() {
        members.entry(def.group_key.as_str()).or_default().push(def);
    }
    let mut ordered: Vec<&MountRow> = mounts.iter().collect();
    ordered.sort_by(|a, b| {
        a.depth
            .cmp(&b.depth)
            .then(a.attribute_key.is_some().cmp(&b.attribute_key.is_some()))
            .then(a.position.cmp(&b.position))
    });
    let mut picked: HashMap<&str, Picked> = HashMap::new();
    for mount in ordered {
        let targets: Vec<&DefinitionRow> = match (&mount.attribute_key, &mount.group_key) {
            (Some(key), _) => defs.get(key).into_iter().collect(),
            (None, Some(group)) => members.get(group.as_str()).cloned().unwrap_or_default(),
            (None, None) => Vec::new(),
        };
        for def in targets {
            if mount.excluded {
                picked.remove(def.key.as_str());
            } else {
                picked.insert(def.key.as_str(), Picked { mount, def });
            }
        }
    }
    let mut items: Vec<Picked> = picked.into_values().collect();
    items.sort_by(|a, b| {
        (a.mount.depth, a.mount.position, a.def.position, &a.def.key).cmp(&(b.mount.depth, b.mount.position, b.def.position, &b.def.key))
    });
    let cards = card_ranks(&items);
    let filters = filter_ranks(&items);
    items
        .iter()
        .enumerate()
        .map(|(index, item)| build(item, index, cards.get(&index).copied(), filters.get(&index).copied()))
        .collect()
}

fn card_ranks(items: &[Picked]) -> HashMap<usize, i16> {
    let mut candidates: Vec<(i16, usize)> = items
        .iter()
        .enumerate()
        .filter(|(_, item)| item.mount.show_on_card)
        .map(|(index, item)| (item.mount.card_position.unwrap_or(CARD_LIMIT as i16), index))
        .collect();
    candidates.sort();
    candidates
        .into_iter()
        .take(CARD_LIMIT)
        .enumerate()
        .map(|(rank, (_, index))| (index, rank as i16 + 1))
        .collect()
}

fn filter_ranks(items: &[Picked]) -> HashMap<usize, i32> {
    let mut candidates: Vec<(i16, i32, usize)> = items
        .iter()
        .enumerate()
        .filter(|(_, item)| item.def.filterable != Filterable::None)
        .filter_map(|(index, item)| item.mount.filter_position.map(|position| (item.mount.depth, position, index)))
        .collect();
    candidates.sort();
    candidates
        .into_iter()
        .enumerate()
        .map(|(rank, (_, _, index))| (index, (rank as i32 + 1) * 10))
        .collect()
}

fn build(item: &Picked, index: usize, card: Option<i16>, filter: Option<i32>) -> AttributeSpec {
    let def = item.def;
    let overrides = &item.mount.overrides;
    let mut labels = def.labels.clone();
    if let Some(custom) = &overrides.label {
        for (locale, text) in custom {
            labels.entry(locale.clone()).or_default().label = text.clone();
        }
    }
    AttributeSpec {
        key: def.key.clone(),
        group_key: def.group_key.clone(),
        value_type: def.value_type,
        unit: def.unit.clone(),
        labels,
        required: item.mount.required,
        min: overrides.min.or(def.min),
        max: overrides.max.or(def.max),
        step: def.step,
        max_length: def.max_length,
        pattern: def.pattern.clone(),
        option_set: overrides.option_set.clone().or_else(|| def.option_set.clone()),
        depends_on_key: def.depends_on_key.clone(),
        filterable: def.filterable,
        searchable_weight: def.searchable_weight,
        sortable: def.sortable,
        sensitive: def.sensitive,
        fact: def.fact,
        show_on_card: card.is_some(),
        card_position: card,
        show_on_detail: item.mount.show_on_detail,
        position: (index as i32 + 1) * 10,
        filter_position: filter,
        ai_hint: def.ai_hint.clone(),
        version: def.version,
    }
}

#[cfg(test)]
mod tests;
