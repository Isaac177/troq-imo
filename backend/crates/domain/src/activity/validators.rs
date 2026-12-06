use chrono::{Duration, Utc};
use kernel::error::{Error, Result};
use serde_json::{json, Map, Value};

use super::messages::ACTIVITY_INVALID;
use super::types::{EventInput, ValidEvent};

pub const MAX_BATCH: usize = 50;
const KINDS: [&str; 9] = [
    "app_open", "screen_view", "listing_view", "search", "filter",
    "favorite_add", "favorite_remove", "contact_reveal", "share",
];
const TARGETS: [&str; 4] = ["listing", "property", "owner", "category"];
const MAX_PROPS: usize = 12;

fn invalid(field: &str) -> Error {
    Error::bad_request(ACTIVITY_INVALID).with_params(json!({ "field": field }))
}

fn hex_id(value: &str, prefix: &str) -> bool {
    value.len() == prefix.len() + 32
        && value.starts_with(prefix)
        && value[prefix.len()..].chars().all(|character| character.is_ascii_hexdigit() && !character.is_ascii_uppercase())
}

pub fn session_id(value: &str) -> Result<&str> {
    if hex_id(value, "ses-") {
        Ok(value)
    } else {
        Err(invalid("sessionId"))
    }
}

fn text(field: &str, value: Option<&str>, max: usize) -> Result<Option<String>> {
    match value.map(str::trim).filter(|item| !item.is_empty()) {
        None => Ok(None),
        Some(item) if item.chars().count() <= max && !item.chars().any(char::is_control) => Ok(Some(item.to_string())),
        Some(_) => Err(invalid(field)),
    }
}

fn identifier(field: &str, value: Option<&str>) -> Result<Option<String>> {
    match text(field, value, 64)? {
        Some(item) if !item.chars().all(|character| character.is_ascii_alphanumeric() || matches!(character, '-' | '_' | '.' | '/' | ':')) => Err(invalid(field)),
        other => Ok(other),
    }
}

fn props(map: Option<Map<String, Value>>) -> Result<Value> {
    let map = map.unwrap_or_default();
    if map.len() > MAX_PROPS {
        return Err(invalid("props"));
    }
    for (key, value) in &map {
        let key_ok = !key.is_empty() && key.len() <= 32 && key.chars().all(|character| character.is_ascii_alphanumeric() || character == '_');
        let value_ok = match value {
            Value::Null | Value::Bool(_) | Value::Number(_) => true,
            Value::String(item) => item.chars().count() <= 200,
            _ => false,
        };
        if !key_ok || !value_ok {
            return Err(invalid("props"));
        }
    }
    Ok(Value::Object(map))
}

pub fn event(input: EventInput) -> Result<ValidEvent> {
    let kind = input.kind.trim().to_ascii_lowercase();
    let Some(kind) = KINDS.iter().copied().find(|item| *item == kind) else {
        return Err(invalid("kind"));
    };
    let target_type = text("targetType", input.target_type.as_deref(), 16)?;
    if let Some(item) = target_type.as_deref() {
        if !TARGETS.contains(&item) {
            return Err(invalid("targetType"));
        }
    }
    let now = Utc::now();
    let occurred_at = input.occurred_at.map(|value| value.clamp(now - Duration::days(1), now)).unwrap_or(now);
    Ok(ValidEvent {
        kind: kind.to_string(),
        screen: identifier("screen", input.screen.as_deref())?,
        target_type,
        target_id: identifier("targetId", input.target_id.as_deref())?,
        query: text("query", input.query.as_deref(), 120)?,
        props: props(input.props)?,
        occurred_at,
    })
}

pub fn batch(events: Vec<EventInput>) -> Result<Vec<ValidEvent>> {
    if events.is_empty() || events.len() > MAX_BATCH {
        return Err(invalid("events"));
    }
    events.into_iter().map(event).collect()
}
