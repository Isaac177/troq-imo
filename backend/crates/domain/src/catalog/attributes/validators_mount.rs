use kernel::error::{Error, Result};
use serde_json::{json, Value};

use super::record_mount::MountRecord;
use super::validators_definition::invalid;
use crate::catalog::locale::is_locale;
use crate::catalog::messages::ATTRIBUTE_INVALID_FIELD;
use crate::catalog::vocab::{Required, ValueType};

pub const MAX_CARD_ATTRIBUTES: i64 = 3;

pub fn target(record: &MountRecord) -> Result<()> {
    match (&record.attribute_key, &record.group_key) {
        (Some(_), None) | (None, Some(_)) => Ok(()),
        _ => Err(invalid("attributeKey")),
    }
}

pub fn shape(record: &mut MountRecord) -> Result<()> {
    if Required::parse(&record.required).is_none() {
        return Err(invalid("required"));
    }
    if record.position < 0 {
        return Err(invalid("position"));
    }
    if record.filter_position.is_some_and(|position| position < 0) {
        return Err(invalid("filterPosition"));
    }
    if record.show_on_card {
        if !record.card_position.is_some_and(|position| (1..=3).contains(&position)) {
            return Err(invalid("cardPosition"));
        }
    } else {
        record.card_position = None;
    }
    let attribute_type = record.attribute_type.as_deref().and_then(ValueType::parse);
    overrides(&record.overrides, record.attribute_key.is_some(), attribute_type)
}

fn overrides(value: &Value, attribute_mount: bool, attribute_type: Option<ValueType>) -> Result<()> {
    let Some(object) = value.as_object() else { return Err(invalid("overrides")) };
    if object.is_empty() {
        return Ok(());
    }
    if !attribute_mount {
        return Err(invalid("overrides"));
    }
    let bad = |field: &str| Error::bad_request(ATTRIBUTE_INVALID_FIELD).with_params(json!({ "field": format!("overrides.{field}") }));
    for (name, item) in object {
        match name.as_str() {
            "optionSet" => {
                if !item.as_str().is_some_and(|key| !key.is_empty()) || !attribute_type.is_some_and(ValueType::is_choice) {
                    return Err(bad("optionSet"));
                }
            }
            "min" | "max" => {
                if !item.is_number() || !attribute_type.is_some_and(ValueType::is_numeric) {
                    return Err(bad(name));
                }
            }
            "label" => label(item).map_err(|_| bad("label"))?,
            other => return Err(bad(other)),
        }
    }
    if let (Some(low), Some(high)) = (object.get("min").and_then(Value::as_f64), object.get("max").and_then(Value::as_f64)) {
        if low > high {
            return Err(bad("min"));
        }
    }
    Ok(())
}

fn label(value: &Value) -> std::result::Result<(), ()> {
    let labels = value.as_object().filter(|labels| !labels.is_empty()).ok_or(())?;
    for (locale, text) in labels {
        let valid = text.as_str().is_some_and(|text| (1..=120).contains(&text.trim().chars().count()));
        if !is_locale(locale) || !valid {
            return Err(());
        }
    }
    Ok(())
}

pub fn override_option_set(record: &MountRecord) -> Option<&str> {
    record.overrides.get("optionSet").and_then(Value::as_str)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record() -> MountRecord {
        MountRecord {
            id: "catattr-1".into(),
            category_id: "cat-a".into(),
            attribute_key: Some("rooms".into()),
            attribute_type: Some("INTEGER".into()),
            group_key: None,
            label: String::new(),
            position: 10,
            required: "NEVER".into(),
            show_on_card: false,
            card_position: None,
            show_on_detail: true,
            filter_position: None,
            excluded: false,
            overrides: json!({}),
        }
    }

    #[test]
    fn exactly_one_target_is_required() {
        assert!(target(&record()).is_ok());
        let mut both = record();
        both.group_key = Some("core".into());
        assert!(target(&both).is_err());
        let mut none = record();
        none.attribute_key = None;
        assert!(target(&none).is_err());
    }

    #[test]
    fn card_position_follows_show_on_card() {
        let mut item = record();
        item.show_on_card = true;
        assert!(shape(&mut item).is_err());
        item.card_position = Some(4);
        assert!(shape(&mut item).is_err());
        item.card_position = Some(2);
        assert!(shape(&mut item).is_ok());
        item.show_on_card = false;
        shape(&mut item).unwrap();
        assert_eq!(item.card_position, None);
    }

    #[test]
    fn required_and_positions_are_checked() {
        let mut item = record();
        item.required = "SOMETIMES".into();
        assert!(shape(&mut item).is_err());
        let mut item = record();
        item.position = -1;
        assert!(shape(&mut item).is_err());
    }

    #[test]
    fn overrides_match_the_attribute_type() {
        let mut item = record();
        item.overrides = json!({ "min": 1, "max": 9, "label": { "en": "Rooms", "fr": "Pièces" } });
        assert!(shape(&mut item).is_ok());
        item.overrides = json!({ "min": 9, "max": 1 });
        assert!(shape(&mut item).is_err());
        item.overrides = json!({ "optionSet": "makes" });
        assert!(shape(&mut item).is_err());
        item.overrides = json!({ "color": "red" });
        assert!(shape(&mut item).is_err());
        item.overrides = json!({ "label": { "EN": "x" } });
        assert!(shape(&mut item).is_err());
        let mut choice = record();
        choice.attribute_type = Some("CHOICE".into());
        choice.overrides = json!({ "optionSet": "makes" });
        assert!(shape(&mut choice).is_ok());
        assert_eq!(override_option_set(&choice), Some("makes"));
    }

    #[test]
    fn group_mounts_carry_no_overrides() {
        let mut group = record();
        group.attribute_key = None;
        group.attribute_type = None;
        group.group_key = Some("core".into());
        assert!(shape(&mut group).is_ok());
        group.overrides = json!({ "min": 1 });
        assert!(shape(&mut group).is_err());
    }
}
