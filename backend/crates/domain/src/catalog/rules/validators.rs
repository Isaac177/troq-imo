use std::collections::HashSet;

use kernel::error::{Error, Result};
use serde_json::json;

use super::types::{RuleLabel, RuleRecord};
use crate::catalog::locale::is_locale;
use crate::catalog::messages::CATEGORY_RULE_INVALID;
use crate::catalog::vocab::{contains, RULE_ACTIONS, RULE_TYPES};

pub fn invalid(field: &str) -> Error {
    Error::bad_request(CATEGORY_RULE_INVALID).with_params(json!({ "field": field }))
}

pub fn shape(record: &mut RuleRecord) -> Result<()> {
    if !contains(RULE_TYPES, &record.rule_type) {
        return Err(invalid("ruleType"));
    }
    if !contains(RULE_ACTIONS, &record.action) {
        return Err(invalid("action"));
    }
    if !matches!(record.status.as_str(), "ACTIVE" | "DISABLED") {
        return Err(invalid("status"));
    }
    if record.position < 0 {
        return Err(invalid("position"));
    }
    if record.locale.as_deref().is_some_and(|locale| !is_locale(locale)) {
        return Err(invalid("locale"));
    }
    record.value_text = record.value_text.take().map(|text| text.trim().to_string()).filter(|text| !text.is_empty());
    if record.value_text.as_ref().is_some_and(|text| text.chars().count() > 160) {
        return Err(invalid("valueText"));
    }
    if record.min_value.is_some_and(|value| !value.is_finite()) || record.max_value.is_some_and(|value| !value.is_finite()) {
        return Err(invalid("minValue"));
    }
    type_requirements(record)
}

fn type_requirements(record: &mut RuleRecord) -> Result<()> {
    let has_text = record.value_text.is_some();
    match record.rule_type.as_str() {
        "BANNED_WORD" => {
            if record.locale.is_none() {
                return Err(invalid("locale"));
            }
            if !has_text {
                return Err(invalid("valueText"));
            }
            record.value_text = record.value_text.take().map(|text| text.to_lowercase());
        }
        "PROHIBITED_ITEM" | "CONTACT_IN_TEXT" | "DUPLICATE_CHECK" | "VERIFICATION_REQUIRED" => {
            if !has_text {
                return Err(invalid("valueText"));
            }
        }
        "PRICE_ANOMALY" => match (record.min_value, record.max_value) {
            (Some(low), Some(high)) if low < high => {}
            _ => return Err(invalid("minValue")),
        },
        "TICKET_FACE_VALUE" => {
            if record.max_value.is_none() {
                return Err(invalid("maxValue"));
            }
        }
        _ => {
            if !has_text || record.max_value.is_none() {
                return Err(invalid("valueText"));
            }
        }
    }
    Ok(())
}

pub fn labels(items: &[RuleLabel]) -> Result<()> {
    let mut seen = HashSet::new();
    for item in items {
        let length = item.label.trim().chars().count();
        if !is_locale(&item.locale) || !seen.insert(item.locale.as_str()) || !(1..=200).contains(&length) {
            return Err(invalid("labels"));
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record(rule_type: &str) -> RuleRecord {
        RuleRecord {
            id: "rule-1".into(),
            category_id: "cat-a".into(),
            rule_type: rule_type.into(),
            locale: None,
            value_text: None,
            min_value: None,
            max_value: None,
            action: "FLAG".into(),
            status: "ACTIVE".into(),
            position: 0,
        }
    }

    #[test]
    fn banned_words_need_a_locale_and_are_lowercased() {
        let mut word = record("BANNED_WORD");
        word.value_text = Some(" Western Union ".into());
        assert!(shape(&mut word).is_err());
        word.locale = Some("en".into());
        shape(&mut word).unwrap();
        assert_eq!(word.value_text.as_deref(), Some("western union"));
    }

    #[test]
    fn text_rules_need_a_value() {
        for kind in ["PROHIBITED_ITEM", "CONTACT_IN_TEXT", "DUPLICATE_CHECK", "VERIFICATION_REQUIRED"] {
            let mut item = record(kind);
            assert!(shape(&mut item).is_err(), "{kind}");
            item.value_text = Some("x".into());
            assert!(shape(&mut item).is_ok(), "{kind}");
        }
    }

    #[test]
    fn price_rules_check_their_numbers() {
        let mut anomaly = record("PRICE_ANOMALY");
        anomaly.min_value = Some(10.0);
        anomaly.max_value = Some(5.0);
        assert!(shape(&mut anomaly).is_err());
        anomaly.max_value = Some(50.0);
        assert!(shape(&mut anomaly).is_ok());
        let mut ticket = record("TICKET_FACE_VALUE");
        assert!(shape(&mut ticket).is_err());
        ticket.max_value = Some(1.5);
        assert!(shape(&mut ticket).is_ok());
        let mut velocity = record("POSTING_VELOCITY");
        velocity.value_text = Some("DAY".into());
        assert!(shape(&mut velocity).is_err());
        velocity.max_value = Some(5.0);
        assert!(shape(&mut velocity).is_ok());
    }

    #[test]
    fn closed_vocabularies_are_enforced() {
        assert!(shape(&mut record("SHOUTING")).is_err());
        let mut action = record("PRICE_ANOMALY");
        action.action = "BLOCK".into();
        assert!(shape(&mut action).is_err());
        let mut status = record("PRICE_ANOMALY");
        status.status = "OFF".into();
        assert!(shape(&mut status).is_err());
    }

    #[test]
    fn labels_need_unique_locales() {
        let item = |locale: &str, label: &str| RuleLabel { locale: locale.into(), label: label.into() };
        assert!(labels(&[item("en", "Firearms"), item("fr", "Armes")]).is_ok());
        assert!(labels(&[item("en", "A"), item("en", "B")]).is_err());
        assert!(labels(&[item("en", " ")]).is_err());
    }
}
