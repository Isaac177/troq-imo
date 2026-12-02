use std::sync::OnceLock;

use chrono::NaiveDate;
use regex::Regex;
use serde_json::{Map, Value};

use super::numbers::{as_decimal, as_integer, bounds, step, YEAR_MAX, YEAR_MIN};
use super::violation::Violation;
use crate::catalog::schema::{AttributeSpec, OptionIndex};
use crate::catalog::vocab::ValueType;

const TEXT_DEFAULT_LENGTH: usize = 200;
const LONG_TEXT_DEFAULT_LENGTH: usize = 5000;
const URL_MAX_LENGTH: usize = 2048;

pub fn is_blank(value: &Value) -> bool {
    match value {
        Value::Null => true,
        Value::String(text) => text.trim().is_empty(),
        Value::Array(items) => items.is_empty(),
        _ => false,
    }
}

pub fn check(spec: &AttributeSpec, value: &Value, index: &OptionIndex, siblings: &Map<String, Value>) -> Option<Violation> {
    match spec.value_type {
        ValueType::Text => text(spec, value, TEXT_DEFAULT_LENGTH),
        ValueType::LongText => text(spec, value, LONG_TEXT_DEFAULT_LENGTH),
        ValueType::Integer => integer(spec, value),
        ValueType::Decimal => decimal(spec, value),
        ValueType::Boolean => (!value.is_boolean()).then(|| Violation::type_invalid(&spec.key)),
        ValueType::Choice => choice(spec, value, index, siblings),
        ValueType::MultiChoice => multi_choice(spec, value, index, siblings),
        ValueType::Date => date(spec, value),
        ValueType::Year => year(spec, value),
        ValueType::Phone => phone(spec, value),
        ValueType::Url => url(spec, value),
        ValueType::MoneyCdf => money(spec, value),
        ValueType::RangeInteger => range(spec, value, false),
        ValueType::RangeMoneyCdf => range(spec, value, true),
    }
}

fn text(spec: &AttributeSpec, value: &Value, default_length: usize) -> Option<Violation> {
    let Some(text) = value.as_str() else { return Some(Violation::type_invalid(&spec.key)) };
    let limit = spec.max_length.map(|length| length as usize).unwrap_or(default_length);
    if text.chars().count() > limit {
        return Some(Violation::out_of_range(&spec.key, "length", Some(limit as f64)));
    }
    let pattern = spec.pattern.as_deref()?;
    match Regex::new(pattern) {
        Ok(regex) if regex.is_match(text) => None,
        _ => Some(Violation::pattern(&spec.key)),
    }
}

fn integer(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    let Some(number) = as_integer(value) else { return Some(Violation::type_invalid(&spec.key)) };
    bounds(spec, number as f64, None, None).or_else(|| step(spec, number as f64))
}

fn decimal(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    let Some(number) = as_decimal(value) else { return Some(Violation::type_invalid(&spec.key)) };
    bounds(spec, number, None, None).or_else(|| step(spec, number))
}

fn year(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    let Some(number) = as_integer(value) else { return Some(Violation::type_invalid(&spec.key)) };
    bounds(spec, number as f64, Some(YEAR_MIN), Some(YEAR_MAX))
}

fn money(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    let Some(number) = as_integer(value) else { return Some(Violation::type_invalid(&spec.key)) };
    bounds(spec, number as f64, Some(0.0), None).or_else(|| step(spec, number as f64))
}

fn range(spec: &AttributeSpec, value: &Value, money: bool) -> Option<Violation> {
    let Some(object) = value.as_object() else { return Some(Violation::type_invalid(&spec.key)) };
    if object.len() != 2 {
        return Some(Violation::type_invalid(&spec.key));
    }
    let (Some(low), Some(high)) = (object.get("min").and_then(as_integer), object.get("max").and_then(as_integer)) else {
        return Some(Violation::type_invalid(&spec.key));
    };
    if low > high {
        return Some(Violation::out_of_range(&spec.key, "range", None));
    }
    let default_min = money.then_some(0.0);
    bounds(spec, low as f64, default_min, None).or_else(|| bounds(spec, high as f64, default_min, None))
}

fn date(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    let valid = value.as_str().is_some_and(|text| NaiveDate::parse_from_str(text, "%Y-%m-%d").is_ok() && text.len() == 10);
    (!valid).then(|| Violation::type_invalid(&spec.key))
}

fn phone(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    static PHONE: OnceLock<Regex> = OnceLock::new();
    let regex = PHONE.get_or_init(|| Regex::new(r"^\+[1-9][0-9]{6,14}$").expect("phone pattern compiles"));
    let valid = value.as_str().is_some_and(|text| regex.is_match(text));
    (!valid).then(|| Violation::type_invalid(&spec.key))
}

fn url(spec: &AttributeSpec, value: &Value) -> Option<Violation> {
    let valid = value.as_str().is_some_and(|text| {
        text.len() <= URL_MAX_LENGTH
            && (text.starts_with("https://") || text.starts_with("http://"))
            && text.len() > 8
            && !text.chars().any(char::is_whitespace)
    });
    (!valid).then(|| Violation::type_invalid(&spec.key))
}

fn choice(spec: &AttributeSpec, value: &Value, index: &OptionIndex, siblings: &Map<String, Value>) -> Option<Violation> {
    let Some(code) = value.as_str() else { return Some(Violation::type_invalid(&spec.key)) };
    option_code(spec, code, index, siblings)
}

fn multi_choice(spec: &AttributeSpec, value: &Value, index: &OptionIndex, siblings: &Map<String, Value>) -> Option<Violation> {
    let Some(items) = value.as_array() else { return Some(Violation::type_invalid(&spec.key)) };
    let mut seen = std::collections::HashSet::new();
    for item in items {
        let Some(code) = item.as_str() else { return Some(Violation::type_invalid(&spec.key)) };
        if !seen.insert(code) {
            return Some(Violation::option_invalid(&spec.key));
        }
        if let Some(violation) = option_code(spec, code, index, siblings) {
            return Some(violation);
        }
    }
    None
}

fn option_code(spec: &AttributeSpec, code: &str, index: &OptionIndex, siblings: &Map<String, Value>) -> Option<Violation> {
    let Some(set) = spec.option_set.as_deref() else { return Some(Violation::option_invalid(&spec.key)) };
    if !index.contains(set, code) {
        return Some(Violation::option_invalid(&spec.key));
    }
    let parent_key = spec.depends_on_key.as_deref()?;
    let Some(parent) = siblings.get(parent_key).and_then(Value::as_str) else {
        return Some(Violation::dependency(&spec.key));
    };
    match index.parent_of(set, code) {
        Some(expected) if expected != parent => Some(Violation::dependency(&spec.key)),
        _ => None,
    }
}
