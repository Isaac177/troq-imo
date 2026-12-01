use kernel::error::{Error, Result};
use serde_json::{json, Map, Value};

use super::messages::{DEVICE_INVALID, DEVICE_PREFERENCES_INVALID};
use super::types::{RegisterDeviceInput, ValidDevice};

const PLATFORMS: [&str; 3] = ["web", "android", "ios"];
const KINDS: [&str; 3] = ["MOBILE", "TABLET", "DESKTOP"];
const MAX_PREFERENCE_KEYS: usize = 24;
const MAX_PREFERENCE_BYTES: usize = 4096;
const MAX_ITEMS: usize = 24;
const MAX_TEXT: usize = 200;
const MAX_PUSH_TOKEN: usize = 4096;

pub fn device_id(value: &str) -> bool {
    value.len() == 36
        && value.starts_with("dev-")
        && value[4..].chars().all(|character| character.is_ascii_hexdigit() && !character.is_ascii_uppercase())
}

pub fn checked_id(value: &str) -> Result<&str> {
    if device_id(value) {
        Ok(value)
    } else {
        Err(Error::bad_request(DEVICE_INVALID).with_params(json!({ "field": "deviceId" })))
    }
}

fn short(field: &str, value: Option<&str>, max: usize, allowed: fn(char) -> bool) -> Result<Option<String>> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(text) if text.chars().count() <= max && text.chars().all(allowed) => Ok(Some(text.to_string())),
        Some(_) => Err(Error::bad_request(DEVICE_INVALID).with_params(json!({ "field": field }))),
    }
}

fn tag(character: char) -> bool {
    character.is_ascii_alphanumeric() || matches!(character, '-' | '_' | '.' | '/' | '+')
}

pub fn register(input: RegisterDeviceInput) -> Result<ValidDevice> {
    let platform = input.platform.trim().to_ascii_lowercase();
    let Some(platform) = PLATFORMS.iter().copied().find(|item| *item == platform) else {
        return Err(Error::bad_request(DEVICE_INVALID).with_params(json!({ "field": "platform", "allowed": PLATFORMS })));
    };
    let kind = input.device_kind.as_deref().map(|value| value.trim().to_ascii_uppercase());
    let device_kind = kind.as_deref().and_then(|value| KINDS.iter().copied().find(|item| *item == value));
    let push_token = match input.push_token.as_deref().map(str::trim).filter(|text| !text.is_empty()) {
        None => None,
        Some(text) if text.len() <= MAX_PUSH_TOKEN && !text.chars().any(char::is_whitespace) => Some(text.to_string()),
        Some(_) => return Err(Error::bad_request(DEVICE_INVALID).with_params(json!({ "field": "pushToken" }))),
    };
    Ok(ValidDevice {
        id: input.device_id.filter(|value| device_id(value)),
        platform,
        locale: short("locale", input.locale.as_deref(), 16, tag)?,
        timezone: short("timezone", input.timezone.as_deref(), 64, tag)?,
        app_version: short("appVersion", input.app_version.as_deref(), 32, tag)?,
        device_kind,
        push_token,
    })
}

fn preference_value(value: &Value) -> bool {
    match value {
        Value::Null | Value::Bool(_) => true,
        Value::Number(number) => number.is_i64() || number.is_f64(),
        Value::String(text) => text.chars().count() <= MAX_TEXT,
        Value::Array(items) => {
            items.len() <= MAX_ITEMS
                && items.iter().all(|item| matches!(item, Value::String(text) if text.chars().count() <= MAX_TEXT) || item.is_number())
        }
        Value::Object(_) => false,
    }
}

pub fn preferences(map: Map<String, Value>) -> Result<Value> {
    let invalid = || Error::bad_request(DEVICE_PREFERENCES_INVALID);
    if map.len() > MAX_PREFERENCE_KEYS {
        return Err(invalid());
    }
    for (key, value) in &map {
        let key_ok = !key.is_empty() && key.len() <= 40 && key.chars().all(|character| character.is_ascii_alphanumeric() || character == '_');
        if !key_ok || !preference_value(value) {
            return Err(invalid());
        }
    }
    let value = Value::Object(map);
    if value.to_string().len() > MAX_PREFERENCE_BYTES {
        return Err(invalid());
    }
    Ok(value)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input(platform: &str) -> RegisterDeviceInput {
        RegisterDeviceInput {
            device_id: None,
            platform: platform.to_string(),
            locale: Some("fr".to_string()),
            timezone: Some("Africa/Lubumbashi".to_string()),
            app_version: None,
            device_kind: Some("mobile".to_string()),
            push_token: None,
        }
    }

    #[test]
    fn device_ids_have_a_fixed_shape() {
        assert!(device_id(&format!("dev-{}", "a1".repeat(16))));
        assert!(!device_id("dev-xyz"));
        assert!(!device_id(&format!("dev-{}", "G1".repeat(16))));
        assert!(!device_id(&format!("usr-{}", "a1".repeat(16))));
    }

    #[test]
    fn registration_accepts_known_platforms_only() {
        assert_eq!(register(input("Web")).unwrap().platform, "web");
        assert_eq!(register(input("android")).unwrap().device_kind, Some("MOBILE"));
        assert!(register(input("windows")).is_err());
    }

    #[test]
    fn a_malformed_device_id_is_dropped_not_trusted() {
        let mut request = input("web");
        request.device_id = Some("../../etc".to_string());
        assert!(register(request).unwrap().id.is_none());
    }

    #[test]
    fn preferences_reject_nesting_and_oversize() {
        let mut nested = Map::new();
        nested.insert("a".to_string(), json!({ "b": 1 }));
        assert!(preferences(nested).is_err());
        let mut long = Map::new();
        long.insert("note".to_string(), Value::String("x".repeat(MAX_TEXT + 1)));
        assert!(preferences(long).is_err());
        let mut fine = Map::new();
        fine.insert("language".to_string(), json!("fr"));
        fine.insert("kinds".to_string(), json!(["sale", "rent_long"]));
        assert!(preferences(fine).is_ok());
    }
}
