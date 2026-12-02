use std::collections::HashMap;

use serde_json::{Map, Value};

use super::owner_view::{LocationView, TranslationView};
use super::public_listing_view::{PublicAttributeView, PublicGroupView};
use crate::catalog::schema::types::{AttributeSpec, OptionSpec};
use crate::catalog::vocab::ValueType;
use crate::catalog::EffectiveSchema;

const BASE_LOCALE: &str = "en";

fn pick_or_empty(values: &HashMap<String, String>, lang: &str) -> String {
    values
        .get(lang)
        .or_else(|| values.get(BASE_LOCALE))
        .or_else(|| values.iter().min_by(|a, b| a.0.cmp(b.0)).map(|(_, value)| value))
        .cloned()
        .unwrap_or_default()
}

pub struct PickedText {
    pub title: String,
    pub description: String,
    pub language: String,
    pub translated_from: Option<String>,
}

pub fn pick_text(
    translations: &[TranslationView],
    source_locale: Option<&str>,
    requested: &str,
    mirror: (&str, &str),
) -> PickedText {
    let source = source_locale.unwrap_or(BASE_LOCALE);
    let chosen = translations
        .iter()
        .find(|item| item.locale == requested)
        .or_else(|| translations.iter().find(|item| item.locale == source))
        .or_else(|| translations.first());
    match chosen {
        Some(item) => PickedText {
            title: item.title.clone(),
            description: item.description.clone(),
            language: item.locale.clone(),
            translated_from: (item.locale != source).then(|| source.to_string()),
        },
        None => PickedText {
            title: mirror.0.to_string(),
            description: mirror.1.to_string(),
            language: source.to_string(),
            translated_from: None,
        },
    }
}

pub fn public_location(lat: Option<f64>, lon: Option<f64>, precision: Option<&str>) -> Option<LocationView> {
    let (lat, lon) = lat.zip(lon)?;
    match precision.unwrap_or("APPROXIMATE") {
        "HIDDEN" => None,
        "EXACT" => Some(LocationView { lat, lon }),
        _ => Some(LocationView { lat: round3(lat), lon: round3(lon) }),
    }
}

fn round3(value: f64) -> f64 {
    (value * 1000.0).round() / 1000.0
}

fn label_of(spec: &AttributeSpec, lang: &str) -> String {
    let map: HashMap<String, String> = spec.labels.iter().map(|(key, value)| (key.clone(), value.label.clone())).collect();
    pick_or_empty(&map, lang)
}

fn option_label(options: &[OptionSpec], code: &str, lang: &str) -> String {
    options
        .iter()
        .find(|option| option.code == code)
        .map(|option| pick_or_empty(&option.labels, lang))
        .filter(|label| !label.is_empty())
        .unwrap_or_else(|| code.to_string())
}

fn scalar(value: &Value) -> String {
    match value {
        Value::String(text) => text.clone(),
        Value::Number(number) => number.to_string(),
        Value::Bool(flag) => flag.to_string(),
        other => other.to_string(),
    }
}

fn display_of(schema: &EffectiveSchema, spec: &AttributeSpec, value: &Value, lang: &str) -> String {
    let options = spec.option_set.as_ref().and_then(|key| schema.option_sets.get(key));
    let text = match (spec.value_type, value) {
        (ValueType::Choice, Value::String(code)) => match options {
            Some(list) => option_label(list, code, lang),
            None => code.clone(),
        },
        (ValueType::MultiChoice, Value::Array(items)) => items
            .iter()
            .filter_map(Value::as_str)
            .map(|code| options.map_or_else(|| code.to_string(), |list| option_label(list, code, lang)))
            .collect::<Vec<_>>()
            .join(", "),
        (ValueType::RangeInteger | ValueType::RangeMoneyCdf, Value::Object(range)) => {
            let low = range.get("min").map(scalar).unwrap_or_default();
            let high = range.get("max").map(scalar).unwrap_or_default();
            format!("{low} - {high}")
        }
        (_, other) => scalar(other),
    };
    match spec.unit.as_deref() {
        Some(unit) if !matches!(spec.value_type, ValueType::Boolean | ValueType::Choice | ValueType::MultiChoice) => {
            format!("{text} {unit}")
        }
        _ => text,
    }
}

fn is_present(value: &Value) -> bool {
    match value {
        Value::Null => false,
        Value::String(text) => !text.trim().is_empty(),
        Value::Array(items) => !items.is_empty(),
        _ => true,
    }
}

pub fn build_attributes(
    schema: &EffectiveSchema,
    attributes: &Map<String, Value>,
    lang: &str,
) -> (Vec<PublicGroupView>, Vec<PublicAttributeView>) {
    let mut specs: Vec<&AttributeSpec> = schema
        .attributes
        .iter()
        .filter(|spec| spec.show_on_detail && !spec.sensitive)
        .filter(|spec| attributes.get(&spec.key).is_some_and(is_present))
        .collect();
    let group_position = |key: &str| {
        schema.groups.iter().find(|group| group.key == key).map_or(i32::MAX, |group| group.position)
    };
    specs.sort_by(|a, b| {
        group_position(&a.group_key)
            .cmp(&group_position(&b.group_key))
            .then(a.position.cmp(&b.position))
            .then(a.key.cmp(&b.key))
    });
    let items: Vec<PublicAttributeView> = specs
        .iter()
        .map(|spec| {
            let value = attributes.get(&spec.key).cloned().unwrap_or(Value::Null);
            PublicAttributeView {
                key: spec.key.clone(),
                label: label_of(spec, lang),
                display: display_of(schema, spec, &value, lang),
                value,
                group_key: spec.group_key.clone(),
                unit: spec.unit.clone(),
                fact: spec.fact,
                on_card: spec.show_on_card,
            }
        })
        .collect();
    let mut groups: Vec<PublicGroupView> = Vec::new();
    for item in &items {
        if groups.iter().any(|group| group.key == item.group_key) {
            continue;
        }
        let label = schema
            .groups
            .iter()
            .find(|group| group.key == item.group_key)
            .map(|group| pick_or_empty(&group.labels, lang))
            .unwrap_or_default();
        groups.push(PublicGroupView { key: item.group_key.clone(), label });
    }
    (groups, items)
}
