use std::collections::HashSet;

use kernel::error::{Error, Result};
use regex::Regex;
use serde_json::json;

use super::record::DefinitionRecord;
use super::types_definition::AttributeTranslation;
use crate::catalog::locale::{is_locale, BASE_LOCALE};
use crate::catalog::messages::{ATTRIBUTE_DEPENDENCY_INVALID, ATTRIBUTE_INVALID_FIELD, ATTRIBUTE_KEY_INVALID, ATTRIBUTE_PATTERN_INVALID, ATTRIBUTE_TYPE_INVALID};
use crate::catalog::vocab::{contains, Filterable, ValueType, UNITS};

pub fn invalid(field: &str) -> Error {
    Error::bad_request(ATTRIBUTE_INVALID_FIELD).with_params(json!({ "field": field }))
}

pub fn is_key(value: &str) -> bool {
    let mut chars = value.chars();
    let first = chars.next().is_some_and(|c| c.is_ascii_lowercase());
    first && (2..=48).contains(&value.len()) && chars.all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_')
}

pub fn key(value: &str) -> Result<()> {
    if is_key(value) {
        Ok(())
    } else {
        Err(Error::bad_request(ATTRIBUTE_KEY_INVALID))
    }
}

pub fn value_type(record: &DefinitionRecord) -> Result<ValueType> {
    ValueType::parse(&record.value_type).ok_or_else(|| Error::bad_request(ATTRIBUTE_TYPE_INVALID))
}

fn is_date_like(value_type: ValueType) -> bool {
    matches!(value_type, ValueType::Date)
}

fn is_text(value_type: ValueType) -> bool {
    matches!(value_type, ValueType::Text | ValueType::LongText)
}

pub fn shape(record: &DefinitionRecord) -> Result<ValueType> {
    let value_type = value_type(record)?;
    if record.unit.as_deref().is_some_and(|unit| !contains(UNITS, unit) || !value_type.is_numeric()) {
        return Err(invalid("unit"));
    }
    if record.option_set_key.is_some() != value_type.is_choice() {
        return Err(invalid("optionSetKey"));
    }
    if let Some(parent) = &record.depends_on_key {
        if !value_type.is_choice() || !is_key(parent) || parent == &record.key {
            return Err(Error::bad_request(ATTRIBUTE_DEPENDENCY_INVALID));
        }
    }
    let has_bounds = record.min_value.is_some() || record.max_value.is_some();
    if has_bounds && !value_type.is_numeric() {
        return Err(invalid("min"));
    }
    if let (Some(low), Some(high)) = (record.min_value, record.max_value) {
        if low > high {
            return Err(invalid("min"));
        }
    }
    if record.step_value.is_some_and(|step| !step.is_finite() || step <= 0.0) || (record.step_value.is_some() && !value_type.is_numeric()) {
        return Err(invalid("step"));
    }
    if record.max_length.is_some_and(|length| !(1..=20000).contains(&length)) || (record.max_length.is_some() && !is_text(value_type)) {
        return Err(invalid("maxLength"));
    }
    pattern(record, value_type)?;
    filterable(record, value_type)?;
    if !(0..=10).contains(&record.searchable_weight) {
        return Err(invalid("searchableWeight"));
    }
    if record.ai_hint.as_ref().is_some_and(|hint| hint.chars().count() > 600) {
        return Err(invalid("aiHint"));
    }
    if record.position < 0 {
        return Err(invalid("position"));
    }
    Ok(value_type)
}

fn pattern(record: &DefinitionRecord, value_type: ValueType) -> Result<()> {
    let Some(pattern) = &record.pattern else { return Ok(()) };
    if !is_text(value_type) {
        return Err(invalid("pattern"));
    }
    if pattern.chars().count() > 200 || Regex::new(pattern).is_err() {
        return Err(Error::bad_request(ATTRIBUTE_PATTERN_INVALID));
    }
    Ok(())
}

fn filterable(record: &DefinitionRecord, value_type: ValueType) -> Result<()> {
    let Some(filter) = Filterable::parse(&record.filterable) else { return Err(invalid("filterable")) };
    let boolean = value_type == ValueType::Boolean;
    let compatible = match filter {
        Filterable::None => true,
        Filterable::Boolean => boolean,
        Filterable::Range => value_type.is_numeric() || is_date_like(value_type),
        Filterable::Equals | Filterable::Multi => !boolean,
    };
    if compatible {
        Ok(())
    } else {
        Err(invalid("filterable"))
    }
}

pub fn translations(items: &[AttributeTranslation], require_base: bool) -> Result<()> {
    let mut seen = HashSet::new();
    for item in items {
        if !is_locale(&item.locale) || !seen.insert(item.locale.as_str()) {
            return Err(invalid("locale"));
        }
        if !(1..=120).contains(&item.label.trim().chars().count()) {
            return Err(invalid("label"));
        }
        if item.help.as_ref().is_some_and(|help| help.chars().count() > 300) {
            return Err(invalid("help"));
        }
    }
    if require_base && !seen.contains(BASE_LOCALE) {
        return Err(invalid("translations"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record(value_type: &str) -> DefinitionRecord {
        DefinitionRecord {
            id: "attr-a".into(),
            key: "area".into(),
            group_key: "core".into(),
            value_type: value_type.into(),
            unit: None,
            option_set_key: None,
            depends_on_key: None,
            min_value: None,
            max_value: None,
            step_value: None,
            max_length: None,
            pattern: None,
            filterable: "NONE".into(),
            searchable_weight: 0,
            sortable: false,
            sensitive: false,
            fact: false,
            ai_hint: None,
            position: 0,
            status: "ACTIVE".into(),
            version: 1,
        }
    }

    fn code(result: Result<ValueType>) -> &'static str {
        result.unwrap_err().code().as_str()
    }

    #[test]
    fn keys_are_lowercase_snake_and_between_two_and_forty_eight_characters() {
        for good in ["area", "area_m2", "x1"] {
            assert!(key(good).is_ok(), "{good}");
        }
        for bad in ["a", "Area", "1a", "a-b", "a b", &"a".repeat(49)] {
            assert!(key(bad).is_err(), "{bad}");
        }
    }

    #[test]
    fn unknown_types_and_numeric_only_options_are_rejected() {
        assert_eq!(code(shape(&record("NUMBER"))), "ATTRIBUTE_TYPE_INVALID");
        let mut text = record("TEXT");
        text.unit = Some("m2".into());
        assert_eq!(code(shape(&text)), "ATTRIBUTE_INVALID_FIELD");
        let mut numeric = record("DECIMAL");
        numeric.unit = Some("m2".into());
        numeric.min_value = Some(1.0);
        numeric.max_value = Some(5.0);
        numeric.step_value = Some(0.5);
        numeric.filterable = "RANGE".into();
        assert!(shape(&numeric).is_ok());
        numeric.min_value = Some(9.0);
        assert!(shape(&numeric).is_err());
    }

    #[test]
    fn choice_types_need_exactly_an_option_set() {
        let mut choice = record("CHOICE");
        assert!(shape(&choice).is_err());
        choice.option_set_key = Some("makes".into());
        choice.filterable = "EQUALS".into();
        assert!(shape(&choice).is_ok());
        let mut text = record("TEXT");
        text.option_set_key = Some("makes".into());
        assert!(shape(&text).is_err());
    }

    #[test]
    fn dependencies_need_a_choice_and_another_key() {
        let mut choice = record("CHOICE");
        choice.option_set_key = Some("models".into());
        choice.depends_on_key = Some("make".into());
        assert!(shape(&choice).is_ok());
        choice.depends_on_key = Some("area".into());
        assert_eq!(code(shape(&choice)), "ATTRIBUTE_DEPENDENCY_INVALID");
        let mut integer = record("INTEGER");
        integer.depends_on_key = Some("make".into());
        assert_eq!(code(shape(&integer)), "ATTRIBUTE_DEPENDENCY_INVALID");
    }

    #[test]
    fn patterns_apply_to_text_and_must_compile() {
        let mut text = record("TEXT");
        text.pattern = Some("^[A-Z]+$".into());
        text.max_length = Some(20);
        assert!(shape(&text).is_ok());
        text.pattern = Some("([".into());
        assert_eq!(code(shape(&text)), "ATTRIBUTE_PATTERN_INVALID");
        let mut integer = record("INTEGER");
        integer.pattern = Some("^1$".into());
        assert_eq!(code(shape(&integer)), "ATTRIBUTE_INVALID_FIELD");
    }

    #[test]
    fn filter_kinds_must_suit_the_type() {
        let mut flag = record("BOOLEAN");
        flag.filterable = "BOOLEAN".into();
        assert!(shape(&flag).is_ok());
        flag.filterable = "EQUALS".into();
        assert!(shape(&flag).is_err());
        let mut number = record("INTEGER");
        number.filterable = "MULTI".into();
        assert!(shape(&number).is_ok());
        let mut text = record("TEXT");
        text.filterable = "RANGE".into();
        assert!(shape(&text).is_err());
        let mut odd = record("TEXT");
        odd.filterable = "SOMETIMES".into();
        assert!(shape(&odd).is_err());
    }

    #[test]
    fn translations_need_a_base_label_and_valid_locales() {
        let item = |locale: &str, label: &str| AttributeTranslation { locale: locale.into(), label: label.into(), help: None };
        assert!(translations(&[item("en", "Area"), item("fr", "Surface")], true).is_ok());
        assert!(translations(&[item("fr", "Surface")], true).is_err());
        assert!(translations(&[item("en", "A"), item("en", "B")], true).is_err());
        assert!(translations(&[item("en", " ")], true).is_err());
    }
}
