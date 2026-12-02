use std::collections::HashMap;

use serde_json::{json, Map, Value};

use super::*;
use crate::catalog::schema::{AttributeSpec, CategoryInfo, CategoryRules, EffectiveSchema, OptionIndex};
use crate::catalog::vocab::{Filterable, ValueType};

fn spec(key: &str, value_type: ValueType, required: Required) -> AttributeSpec {
    AttributeSpec {
        key: key.into(),
        group_key: "g".into(),
        value_type,
        unit: None,
        labels: HashMap::new(),
        required,
        min: None,
        max: None,
        step: None,
        max_length: None,
        pattern: None,
        option_set: None,
        depends_on_key: None,
        filterable: Filterable::None,
        searchable_weight: 0,
        sortable: false,
        sensitive: false,
        fact: false,
        show_on_card: false,
        card_position: None,
        show_on_detail: true,
        position: 10,
        filter_position: None,
        ai_hint: None,
        version: 1,
    }
}

fn choice(key: &str, set: &str, required: Required) -> AttributeSpec {
    let mut item = spec(key, ValueType::Choice, required);
    item.option_set = Some(set.into());
    item
}

fn schema(attributes: Vec<AttributeSpec>) -> EffectiveSchema {
    let mut index = OptionIndex::default();
    index.insert("makes", "toyota", None);
    index.insert("makes", "kia", None);
    index.insert("models", "corolla", Some("toyota"));
    index.insert("models", "rio", Some("kia"));
    index.insert("models", "generic", None);
    EffectiveSchema {
        category: CategoryInfo {
            id: "c".into(),
            slug: "c".into(),
            path: "c".into(),
            level: 1,
            icon: "Tag".into(),
            names: HashMap::new(),
            breadcrumb: vec![],
            ancestor_ids: vec!["c".into()],
            is_leaf: true,
            active: true,
            cities: vec!["GOMA".into()],
        },
        rules: CategoryRules {
            listing_types: vec!["SELL".into()],
            price_models: vec!["FIXED".into()],
            price_periods: vec!["ONE_TIME".into()],
            expiry_days: 30,
            photos_min: 0,
            photos_max: 10,
            moderation_level: "STANDARD".into(),
            contact_mode: "REVEAL".into(),
            seller_types: vec!["INDIVIDUAL".into()],
            allows_wanted: false,
            vertical_modules: vec![],
        },
        groups: vec![],
        attributes,
        option_sets: HashMap::new(),
        option_index: index,
        revision: 1,
    }
}

fn attrs(value: Value) -> Map<String, Value> {
    value.as_object().cloned().unwrap()
}

fn codes(violations: &[Violation]) -> Vec<(&'static str, &str, Option<&'static str>)> {
    violations.iter().map(|v| (v.code.as_str(), v.key.as_str(), v.kind)).collect()
}

#[test]
fn unknown_keys_are_reported_in_sorted_order() {
    let found = validate_attributes(&schema(vec![]), &attrs(json!({ "zeta": 1, "alpha": 2 })), true);
    assert_eq!(codes(&found), vec![("ATTRIBUTE_UNKNOWN", "alpha", None), ("ATTRIBUTE_UNKNOWN", "zeta", None)]);
}

#[test]
fn always_is_required_in_drafts_and_on_publish_only_when_publishing() {
    let model = schema(vec![spec("a", ValueType::Integer, Required::Always), spec("b", ValueType::Integer, Required::OnPublish)]);
    let draft = validate_attributes(&model, &attrs(json!({})), false);
    assert_eq!(codes(&draft), vec![("ATTRIBUTE_REQUIRED", "a", None)]);
    let publish = validate_attributes(&model, &attrs(json!({ "b": "  " })), true);
    assert_eq!(codes(&publish), vec![("ATTRIBUTE_REQUIRED", "a", None), ("ATTRIBUTE_REQUIRED", "b", None)]);
}

#[test]
fn numbers_check_type_bounds_and_step() {
    let mut rooms = spec("rooms", ValueType::Integer, Required::Never);
    rooms.min = Some(1.0);
    rooms.max = Some(20.0);
    let mut area = spec("area", ValueType::Decimal, Required::Never);
    area.step = Some(0.5);
    let model = schema(vec![rooms, area]);
    let run = |value: Value| codes(&validate_attributes(&model, &attrs(value), true)).len();
    assert_eq!(run(json!({ "rooms": 3, "area": 12.5 })), 0);
    assert_eq!(run(json!({ "rooms": 3.0 })), 0);
    let found = validate_attributes(&model, &attrs(json!({ "rooms": 0, "area": 12.3 })), true);
    assert_eq!(codes(&found), vec![("ATTRIBUTE_OUT_OF_RANGE", "rooms", Some("min")), ("ATTRIBUTE_OUT_OF_RANGE", "area", Some("step"))]);
    let found = validate_attributes(&model, &attrs(json!({ "rooms": 21, "area": "x" })), true);
    assert_eq!(codes(&found), vec![("ATTRIBUTE_OUT_OF_RANGE", "rooms", Some("max")), ("ATTRIBUTE_TYPE_INVALID", "area", None)]);
    assert_eq!(run(json!({ "rooms": 2.5 })), 1);
}

#[test]
fn text_limits_and_patterns_apply() {
    let mut plate = spec("plate", ValueType::Text, Required::Never);
    plate.max_length = Some(8);
    plate.pattern = Some("^[A-Z0-9 -]+$".into());
    let model = schema(vec![plate]);
    assert!(validate_attributes(&model, &attrs(json!({ "plate": "AB-123" })), true).is_empty());
    let long = validate_attributes(&model, &attrs(json!({ "plate": "AAAAAAAAA" })), true);
    assert_eq!(codes(&long), vec![("ATTRIBUTE_OUT_OF_RANGE", "plate", Some("length"))]);
    let bad = validate_attributes(&model, &attrs(json!({ "plate": "ab" })), true);
    assert_eq!(codes(&bad), vec![("ATTRIBUTE_PATTERN_INVALID", "plate", None)]);
}

#[test]
fn simple_types_are_checked() {
    let model = schema(vec![
        spec("flag", ValueType::Boolean, Required::Never),
        spec("day", ValueType::Date, Required::Never),
        spec("built", ValueType::Year, Required::Never),
        spec("tel", ValueType::Phone, Required::Never),
        spec("site", ValueType::Url, Required::Never),
        spec("price", ValueType::MoneyCdf, Required::Never),
    ]);
    let good = json!({ "flag": true, "day": "2026-12-02", "built": 2019, "tel": "+243990000000", "site": "https://a.cd/x", "price": 250000 });
    assert!(validate_attributes(&model, &attrs(good), true).is_empty());
    let bad = json!({ "flag": "yes", "day": "02/12/2026", "built": 1500, "tel": "0990000000", "site": "ftp://a", "price": -5 });
    let found = validate_attributes(&model, &attrs(bad), true);
    assert_eq!(
        codes(&found),
        vec![
            ("ATTRIBUTE_TYPE_INVALID", "flag", None),
            ("ATTRIBUTE_TYPE_INVALID", "day", None),
            ("ATTRIBUTE_OUT_OF_RANGE", "built", Some("min")),
            ("ATTRIBUTE_TYPE_INVALID", "tel", None),
            ("ATTRIBUTE_TYPE_INVALID", "site", None),
            ("ATTRIBUTE_OUT_OF_RANGE", "price", Some("min")),
        ]
    );
    assert!(!validate_attributes(&model, &attrs(json!({ "price": 12.5 })), true).is_empty());
}

#[test]
fn ranges_need_both_ends_in_order() {
    let model = schema(vec![spec("salary", ValueType::RangeMoneyCdf, Required::Never)]);
    assert!(validate_attributes(&model, &attrs(json!({ "salary": { "min": 100, "max": 200 } })), true).is_empty());
    let inverted = validate_attributes(&model, &attrs(json!({ "salary": { "min": 300, "max": 200 } })), true);
    assert_eq!(codes(&inverted), vec![("ATTRIBUTE_OUT_OF_RANGE", "salary", Some("range"))]);
    let partial = validate_attributes(&model, &attrs(json!({ "salary": { "min": 300 } })), true);
    assert_eq!(codes(&partial), vec![("ATTRIBUTE_TYPE_INVALID", "salary", None)]);
}

#[test]
fn choices_must_exist_and_multi_choices_must_not_repeat() {
    let mut features = spec("features", ValueType::MultiChoice, Required::Never);
    features.option_set = Some("makes".into());
    let model = schema(vec![choice("make", "makes", Required::Never), features]);
    assert!(validate_attributes(&model, &attrs(json!({ "make": "kia", "features": ["kia", "toyota"] })), true).is_empty());
    let found = validate_attributes(&model, &attrs(json!({ "make": "ford", "features": ["kia", "kia"] })), true);
    assert_eq!(codes(&found), vec![("ATTRIBUTE_OPTION_INVALID", "make", None), ("ATTRIBUTE_OPTION_INVALID", "features", None)]);
}

#[test]
fn dependent_choices_follow_their_parent() {
    let mut model_spec = choice("model", "models", Required::OnPublish);
    model_spec.depends_on_key = Some("make".into());
    let model = schema(vec![choice("make", "makes", Required::Never), model_spec]);
    assert!(validate_attributes(&model, &attrs(json!({ "make": "toyota", "model": "corolla" })), true).is_empty());
    assert!(validate_attributes(&model, &attrs(json!({ "make": "toyota", "model": "generic" })), true).is_empty());
    let mismatch = validate_attributes(&model, &attrs(json!({ "make": "kia", "model": "corolla" })), true);
    assert_eq!(codes(&mismatch), vec![("ATTRIBUTE_DEPENDENCY_INVALID", "model", None)]);
    let orphan = validate_attributes(&model, &attrs(json!({ "model": "rio" })), true);
    assert_eq!(codes(&orphan), vec![("ATTRIBUTE_DEPENDENCY_INVALID", "model", None)]);
    assert!(validate_attributes(&model, &attrs(json!({})), true).is_empty());
}

#[test]
fn violations_become_one_bad_request_with_every_detail() {
    let model = schema(vec![spec("a", ValueType::Integer, Required::Always)]);
    let found = validate_attributes(&model, &attrs(json!({ "z": 1 })), true);
    let error = into_result(found).unwrap_err();
    assert_eq!(error.code().as_str(), "ATTRIBUTE_UNKNOWN");
    let params = error.params().unwrap();
    assert_eq!(params["key"], "z");
    assert_eq!(params["violations"].as_array().unwrap().len(), 2);
    assert!(into_result(vec![]).is_ok());
}
