use std::collections::{HashMap, HashSet};

use kernel::error::{Error, Result};
use serde_json::{json, Value};

use super::types::{ImportOptionRow, OptionLabel};
use crate::catalog::locale::{is_locale, BASE_LOCALE};
use crate::catalog::messages::{OPTION_IMPORT_TOO_LARGE, OPTION_INVALID_FIELD};

pub const IMPORT_LIMIT: usize = 2000;

pub fn invalid(field: &str) -> Error {
    Error::bad_request(OPTION_INVALID_FIELD).with_params(json!({ "field": field }))
}

pub fn set_key(value: &str) -> Result<()> {
    let mut chars = value.chars();
    let valid = chars.next().is_some_and(|c| c.is_ascii_lowercase())
        && (2..=64).contains(&value.len())
        && chars.all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_');
    if valid {
        Ok(())
    } else {
        Err(invalid("key"))
    }
}

pub fn code(value: &str) -> Result<()> {
    let mut chars = value.chars();
    let valid = chars.next().is_some_and(|c| c.is_ascii_alphanumeric())
        && value.len() <= 64
        && chars.all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '.' | ':' | '-'));
    if valid {
        Ok(())
    } else {
        Err(invalid("code"))
    }
}

pub fn position(value: Option<i32>) -> Result<i32> {
    match value {
        None => Ok(0),
        Some(number) if (0..=1_000_000).contains(&number) => Ok(number),
        Some(_) => Err(invalid("position")),
    }
}

pub fn meta(value: Option<&Value>) -> Result<Value> {
    match value {
        None => Ok(json!({})),
        Some(Value::Object(object)) if serde_json::to_string(object).map_or(false, |text| text.len() <= 2000) => {
            Ok(Value::Object(object.clone()))
        }
        Some(_) => Err(invalid("meta")),
    }
}

pub fn status(value: &str) -> Result<()> {
    if matches!(value, "ACTIVE" | "RETIRED") {
        Ok(())
    } else {
        Err(invalid("status"))
    }
}

fn label_ok(locale: &str, label: &str) -> bool {
    is_locale(locale) && (1..=160).contains(&label.trim().chars().count())
}

pub fn labels(items: &[OptionLabel], require_base: bool) -> Result<()> {
    let mut seen = HashSet::new();
    for item in items {
        if !label_ok(&item.locale, &item.label) || !seen.insert(item.locale.as_str()) {
            return Err(invalid("labels"));
        }
    }
    if require_base && !seen.contains(BASE_LOCALE) {
        return Err(invalid("labels"));
    }
    Ok(())
}

pub fn import_rows(rows: &[ImportOptionRow]) -> Result<()> {
    if rows.is_empty() {
        return Err(invalid("rows"));
    }
    if rows.len() > IMPORT_LIMIT {
        return Err(Error::bad_request(OPTION_IMPORT_TOO_LARGE).with_params(json!({ "max": IMPORT_LIMIT })));
    }
    let mut seen = HashSet::new();
    for row in rows {
        code(&row.code)?;
        position(row.position)?;
        meta(row.meta.as_ref())?;
        if !seen.insert(row.code.as_str()) {
            return Err(invalid("rows"));
        }
        let labels: HashMap<&String, &String> = row.labels.iter().collect();
        if !labels.contains_key(&BASE_LOCALE.to_string()) || labels.iter().any(|(locale, label)| !label_ok(locale, label)) {
            return Err(invalid("labels"));
        }
        if let Some(parent) = &row.parent_code {
            code(parent)?;
            if parent == &row.code {
                return Err(invalid("parentCode"));
            }
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(code: &str, parent: Option<&str>) -> ImportOptionRow {
        ImportOptionRow {
            code: code.into(),
            parent_code: parent.map(str::to_string),
            position: Some(10),
            meta: None,
            labels: HashMap::from([("en".to_string(), code.to_string())]),
        }
    }

    #[test]
    fn set_keys_and_codes_follow_their_shapes() {
        assert!(set_key("vehicle_makes").is_ok());
        for bad in ["V", "1a", "a-b", "a"] {
            assert!(set_key(bad).is_err(), "{bad}");
        }
        assert!(code("TOYOTA").is_ok());
        assert!(code("a.b:c-d_e").is_ok());
        for bad in ["", "_a", "a b", &"a".repeat(65)] {
            assert!(code(bad).is_err(), "{bad}");
        }
    }

    #[test]
    fn meta_is_a_small_object() {
        assert_eq!(meta(None).unwrap(), json!({}));
        assert!(meta(Some(&json!({ "icon": "x" }))).is_ok());
        assert!(meta(Some(&json!([1]))).is_err());
        assert!(meta(Some(&json!({ "a": "x".repeat(2100) }))).is_err());
    }

    #[test]
    fn labels_need_unique_locales_and_a_base_label_when_required() {
        let item = |locale: &str, label: &str| OptionLabel { locale: locale.into(), label: label.into() };
        assert!(labels(&[item("en", "A"), item("fr", "B")], true).is_ok());
        assert!(labels(&[item("fr", "B")], true).is_err());
        assert!(labels(&[item("fr", "B")], false).is_ok());
        assert!(labels(&[item("en", "A"), item("en", "B")], false).is_err());
        assert!(labels(&[item("en", " ")], false).is_err());
    }

    #[test]
    fn import_rows_are_bounded_unique_and_labelled() {
        assert!(import_rows(&[row("a", None), row("b", Some("a"))]).is_ok());
        assert!(import_rows(&[]).is_err());
        assert!(import_rows(&[row("a", None), row("a", None)]).is_err());
        assert!(import_rows(&[row("a", Some("a"))]).is_err());
        let mut unlabelled = row("a", None);
        unlabelled.labels.clear();
        assert!(import_rows(&[unlabelled]).is_err());
        let big: Vec<ImportOptionRow> = (0..=IMPORT_LIMIT).map(|index| row(&format!("c{index}"), None)).collect();
        assert_eq!(import_rows(&big).unwrap_err().code().as_str(), "OPTION_IMPORT_TOO_LARGE");
    }
}
