use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{CHAT_BODY_INVALID, CHAT_KIND_INVALID, CHAT_STATUS_INVALID};
use super::types::BODY_LIMIT;

pub const POST: &str = "POST";
pub const RESERVATION: &str = "RESERVATION";
pub const SUPPORT: &str = "SUPPORT";
pub const DIRECT: &str = "DIRECT";
pub const OPEN: &str = "OPEN";
pub const CLOSED: &str = "CLOSED";

pub fn body(value: &str) -> Result<String> {
    let text = value.trim().to_string();
    if text.is_empty() || text.chars().count() > BODY_LIMIT {
        return Err(Error::bad_request(CHAT_BODY_INVALID).with_params(json!({ "max": BODY_LIMIT })));
    }
    Ok(text)
}

pub fn optional_body(value: &str) -> Result<String> {
    let text = value.trim().to_string();
    if text.chars().count() > BODY_LIMIT {
        return Err(Error::bad_request(CHAT_BODY_INVALID).with_params(json!({ "max": BODY_LIMIT })));
    }
    Ok(text)
}

pub fn kind(value: &str) -> Result<&'static str> {
    match value.trim().to_ascii_uppercase().as_str() {
        "POST" => Ok(POST),
        "RESERVATION" => Ok(RESERVATION),
        "SUPPORT" => Ok(SUPPORT),
        "DIRECT" => Ok(DIRECT),
        _ => Err(Error::bad_request(CHAT_KIND_INVALID)),
    }
}

pub fn status(value: &str) -> Result<&'static str> {
    match value.trim().to_ascii_uppercase().as_str() {
        "OPEN" => Ok(OPEN),
        "CLOSED" => Ok(CLOSED),
        _ => Err(Error::bad_request(CHAT_STATUS_INVALID)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bodies_are_trimmed_and_bounded() {
        assert_eq!(body("  hello ").unwrap(), "hello");
        assert!(body("   ").is_err());
        assert!(body(&"x".repeat(BODY_LIMIT + 1)).is_err());
        assert!(body(&"x".repeat(BODY_LIMIT)).is_ok());
    }

    #[test]
    fn kinds_and_statuses_are_limited() {
        assert_eq!(kind(" post ").unwrap(), POST);
        assert!(kind("group").is_err());
        assert_eq!(status("closed").unwrap(), CLOSED);
        assert!(status("archived").is_err());
    }
}
