use std::collections::BTreeMap;

use chrono::NaiveDate;
use kernel::error::{Error, Result};
use serde_json::json;

use super::params::{invalid, list};
use super::types::{AttributeCondition, AttributeFilter};
use crate::catalog::messages::{ATTRIBUTE_TYPE_INVALID, ATTRIBUTE_UNKNOWN};
use crate::catalog::schema::AttributeSpec;
use crate::catalog::vocab::{Filterable, ValueType};

const MAX_FILTERS: usize = 12;

#[derive(Default)]
struct Slot {
    equal: Option<String>,
    min: Option<String>,
    max: Option<String>,
}

fn unknown(key: &str) -> Error {
    Error::bad_request(ATTRIBUTE_UNKNOWN).with_params(json!({ "key": key }))
}

fn wrong_type(key: &str) -> Error {
    Error::bad_request(ATTRIBUTE_TYPE_INVALID).with_params(json!({ "key": key }))
}

fn find<'a>(specs: &'a [AttributeSpec], key: &str) -> Option<&'a AttributeSpec> {
    specs.iter().find(|spec| spec.key == key)
}

fn route<'a>(specs: &'a [AttributeSpec], raw_key: &str) -> Result<(&'a AttributeSpec, u8)> {
    let (spec, bound) = if let Some(spec) = find(specs, raw_key) {
        (spec, 0)
    } else if let Some(spec) = raw_key.strip_suffix("_min").and_then(|base| find(specs, base)) {
        (spec, 1)
    } else if let Some(spec) = raw_key.strip_suffix("_max").and_then(|base| find(specs, base)) {
        (spec, 2)
    } else {
        return Err(unknown(raw_key));
    };
    if spec.filterable == Filterable::None {
        return Err(unknown(raw_key));
    }
    Ok((spec, bound))
}

fn number_text(key: &str, spec: &AttributeSpec, raw: &str) -> Result<String> {
    let trimmed = raw.trim();
    if spec.value_type == ValueType::Date {
        let date = NaiveDate::parse_from_str(trimmed, "%Y-%m-%d").map_err(|_| wrong_type(key))?;
        let epoch = NaiveDate::from_ymd_opt(1970, 1, 1).ok_or_else(|| wrong_type(key))?;
        return Ok((date - epoch).num_days().to_string());
    }
    let value: f64 = trimmed.parse().map_err(|_| wrong_type(key))?;
    if !value.is_finite() {
        return Err(wrong_type(key));
    }
    Ok(format!("{value}"))
}

fn is_numeric(spec: &AttributeSpec) -> bool {
    spec.value_type.is_numeric() || spec.value_type == ValueType::Date
}

fn condition(spec: &AttributeSpec, slot: &Slot) -> Result<AttributeCondition> {
    let key = spec.key.as_str();
    match spec.filterable {
        Filterable::Range => {
            if slot.equal.is_some() && (slot.min.is_some() || slot.max.is_some()) {
                return Err(wrong_type(key));
            }
            let min = slot.equal.as_ref().or(slot.min.as_ref());
            let max = slot.equal.as_ref().or(slot.max.as_ref());
            let min = min.map(|raw| number_text(key, spec, raw)).transpose()?;
            let max = max.map(|raw| number_text(key, spec, raw)).transpose()?;
            if let (Some(low), Some(high)) = (&min, &max) {
                let low: f64 = low.parse().map_err(|_| wrong_type(key))?;
                let high: f64 = high.parse().map_err(|_| wrong_type(key))?;
                if low > high {
                    return Err(invalid(key, "range"));
                }
            }
            Ok(AttributeCondition::Range { min, max })
        }
        Filterable::Boolean => {
            if slot.min.is_some() || slot.max.is_some() {
                return Err(wrong_type(key));
            }
            match slot.equal.as_deref().map(str::trim) {
                Some("true") => Ok(AttributeCondition::Bool(true)),
                Some("false") => Ok(AttributeCondition::Bool(false)),
                _ => Err(wrong_type(key)),
            }
        }
        Filterable::Equals | Filterable::Multi => {
            if slot.min.is_some() || slot.max.is_some() {
                return Err(wrong_type(key));
            }
            let values = list(key, slot.equal.as_deref())?;
            if values.is_empty() {
                return Err(wrong_type(key));
            }
            if is_numeric(spec) {
                let numbers: Result<Vec<String>> = values.iter().map(|value| number_text(key, spec, value)).collect();
                return Ok(AttributeCondition::NumberIn(numbers?));
            }
            if spec.value_type == ValueType::MultiChoice {
                Ok(AttributeCondition::AllOf(values))
            } else {
                Ok(AttributeCondition::AnyOf(values))
            }
        }
        Filterable::None => Err(unknown(key)),
    }
}

pub fn build(specs: &[AttributeSpec], pairs: &[(String, String)]) -> Result<Vec<AttributeFilter>> {
    if pairs.is_empty() {
        return Ok(Vec::new());
    }
    let mut slots: BTreeMap<String, (&AttributeSpec, Slot)> = BTreeMap::new();
    for (raw_key, value) in pairs {
        let (spec, bound) = route(specs, raw_key)?;
        let entry = slots.entry(spec.key.clone()).or_insert_with(|| (spec, Slot::default()));
        let target = match bound {
            0 => &mut entry.1.equal,
            1 => &mut entry.1.min,
            _ => &mut entry.1.max,
        };
        *target = Some(value.clone());
    }
    if slots.len() > MAX_FILTERS {
        return Err(invalid("attributes", "too_many"));
    }
    slots
        .into_values()
        .map(|(spec, slot)| Ok(AttributeFilter { key: spec.key.clone(), condition: condition(spec, &slot)? }))
        .collect()
}

#[cfg(test)]
mod tests {
    use std::collections::HashMap;

    use super::*;
    use crate::catalog::vocab::Required;

    fn spec(key: &str, value_type: ValueType, filterable: Filterable) -> AttributeSpec {
        AttributeSpec {
            key: key.to_string(),
            group_key: "details".to_string(),
            value_type,
            unit: None,
            labels: HashMap::new(),
            required: Required::Never,
            min: None,
            max: None,
            step: None,
            max_length: None,
            pattern: None,
            option_set: None,
            depends_on_key: None,
            filterable,
            searchable_weight: 0,
            sortable: false,
            sensitive: false,
            fact: false,
            show_on_card: false,
            card_position: None,
            show_on_detail: true,
            position: 0,
            filter_position: None,
            ai_hint: None,
            version: 1,
        }
    }

    fn specs() -> Vec<AttributeSpec> {
        vec![
            spec("bedrooms", ValueType::Integer, Filterable::Range),
            spec("fuel", ValueType::Choice, Filterable::Multi),
            spec("amenities", ValueType::MultiChoice, Filterable::Multi),
            spec("furnished", ValueType::Boolean, Filterable::Boolean),
            spec("year", ValueType::Year, Filterable::Equals),
            spec("rent_range", ValueType::RangeMoneyCdf, Filterable::Range),
            spec("notes", ValueType::Text, Filterable::None),
        ]
    }

    fn pairs(items: &[(&str, &str)]) -> Vec<(String, String)> {
        items.iter().map(|(key, value)| (key.to_string(), value.to_string())).collect()
    }

    #[test]
    fn range_bounds_are_merged_per_key() {
        let built = build(&specs(), &pairs(&[("bedrooms_min", "2"), ("bedrooms_max", "4")])).unwrap();
        assert_eq!(built.len(), 1);
        assert_eq!(built[0].condition, AttributeCondition::Range { min: Some("2".into()), max: Some("4".into()) });
    }

    #[test]
    fn range_with_inverted_bounds_is_rejected() {
        assert!(build(&specs(), &pairs(&[("bedrooms_min", "5"), ("bedrooms_max", "2")])).is_err());
    }

    #[test]
    fn choice_lists_are_any_and_multi_choice_lists_are_all() {
        let built = build(&specs(), &pairs(&[("fuel", "diesel,petrol"), ("amenities", "wifi,pool")])).unwrap();
        let fuel = built.iter().find(|filter| filter.key == "fuel").unwrap();
        let amenities = built.iter().find(|filter| filter.key == "amenities").unwrap();
        assert_eq!(fuel.condition, AttributeCondition::AnyOf(vec!["diesel".into(), "petrol".into()]));
        assert_eq!(amenities.condition, AttributeCondition::AllOf(vec!["wifi".into(), "pool".into()]));
    }

    #[test]
    fn booleans_and_numeric_equality_are_typed() {
        let built = build(&specs(), &pairs(&[("furnished", "true"), ("year", "2015,2016")])).unwrap();
        assert!(built.iter().any(|filter| filter.condition == AttributeCondition::Bool(true)));
        assert!(built.iter().any(|filter| filter.condition == AttributeCondition::NumberIn(vec!["2015".into(), "2016".into()])));
        assert!(build(&specs(), &pairs(&[("furnished", "maybe")])).is_err());
        assert!(build(&specs(), &pairs(&[("year", "abc")])).is_err());
    }

    #[test]
    fn unknown_and_non_filterable_keys_are_rejected() {
        assert!(build(&specs(), &pairs(&[("colour", "red")])).is_err());
        assert!(build(&specs(), &pairs(&[("notes", "x")])).is_err());
        assert!(build(&specs(), &pairs(&[("notes_min", "1")])).is_err());
    }

    #[test]
    fn exact_value_on_a_range_filter_means_equal_bounds() {
        let built = build(&specs(), &pairs(&[("rent_range", "500")])).unwrap();
        assert_eq!(built[0].condition, AttributeCondition::Range { min: Some("500".into()), max: Some("500".into()) });
    }

    #[test]
    fn no_pairs_means_no_filters() {
        assert!(build(&[], &[]).unwrap().is_empty());
        assert!(build(&[], &pairs(&[("bedrooms", "2")])).is_err());
    }
}
