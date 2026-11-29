use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{
    PLAN_INVALID_DECISION, PLAN_INVALID_FIELD, PLAN_PAYMENT_NOTE_TOO_LONG, PLAN_PAYMENT_REASON_REQUIRED,
    PLAN_PAYMENT_REASON_UNKNOWN, PLAN_PAYMENT_REF_REQUIRED,
};
use super::types::{ACTIVE, APPROVED, ARCHIVED, CANCELLED, PENDING, REJECTED, REJECTION_REASONS};

const MAX_LIMIT: i32 = 1000;
const MAX_PRICE: i64 = 1_000_000_000;
const MAX_PERIOD_DAYS: i32 = 366;
const MAX_POSITION: i32 = 1000;
const MAX_NOTE: usize = 500;
const MAX_REF: usize = 80;

fn invalid(field: &str) -> Error {
    Error::bad_request(PLAN_INVALID_FIELD).with_params(json!({ "field": field }))
}

pub fn code(value: &str) -> Result<String> {
    let value = value.trim().to_lowercase();
    let valid = (2..=32).contains(&value.chars().count())
        && value.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_');
    if valid { Ok(value) } else { Err(invalid("code")) }
}

pub fn name(field: &str, value: &str) -> Result<String> {
    let value = value.trim();
    if value.is_empty() || value.chars().count() > 80 {
        return Err(invalid(field));
    }
    Ok(value.to_string())
}

pub fn limit(value: i32) -> Result<i32> {
    if (1..=MAX_LIMIT).contains(&value) { Ok(value) } else { Err(invalid("activeOfferLimit")) }
}

pub fn price(value: i64) -> Result<i64> {
    if (1..=MAX_PRICE).contains(&value) { Ok(value) } else { Err(invalid("priceCdf")) }
}

pub fn period(value: i32) -> Result<i32> {
    if (1..=MAX_PERIOD_DAYS).contains(&value) { Ok(value) } else { Err(invalid("periodDays")) }
}

pub fn position(value: i32) -> Result<i32> {
    if (0..=MAX_POSITION).contains(&value) { Ok(value) } else { Err(invalid("position")) }
}

pub fn plan_status(value: &str) -> Result<&'static str> {
    match value {
        ACTIVE => Ok(ACTIVE),
        ARCHIVED => Ok(ARCHIVED),
        _ => Err(invalid("status")),
    }
}

pub fn payment_status(value: &str) -> Result<&'static str> {
    [PENDING, APPROVED, REJECTED, CANCELLED]
        .into_iter()
        .find(|status| *status == value)
        .ok_or_else(|| invalid("status"))
}

pub fn payment_ref(value: &str) -> Result<String> {
    let value = value.trim();
    if value.is_empty() {
        return Err(Error::bad_request(PLAN_PAYMENT_REF_REQUIRED));
    }
    if value.chars().count() > MAX_REF {
        return Err(invalid("paymentRef"));
    }
    Ok(value.to_string())
}

pub fn note(value: Option<String>) -> Result<Option<String>> {
    let Some(value) = value else { return Ok(None) };
    let value = value.trim().to_string();
    if value.is_empty() {
        return Ok(None);
    }
    if value.chars().count() > MAX_NOTE {
        return Err(Error::bad_request(PLAN_PAYMENT_NOTE_TOO_LONG));
    }
    Ok(Some(value))
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Decision {
    Approve,
    Reject,
}

pub fn decision(value: &str) -> Result<Decision> {
    match value {
        "APPROVE" => Ok(Decision::Approve),
        "REJECT" => Ok(Decision::Reject),
        _ => Err(Error::bad_request(PLAN_INVALID_DECISION)),
    }
}

pub fn rejection_reason(decision: Decision, value: Option<&str>) -> Result<Option<&'static str>> {
    match (decision, value) {
        (Decision::Approve, _) => Ok(None),
        (Decision::Reject, None) => Err(Error::bad_request(PLAN_PAYMENT_REASON_REQUIRED)),
        (Decision::Reject, Some(value)) => REJECTION_REASONS
            .iter()
            .copied()
            .find(|reason| *reason == value)
            .map(Some)
            .ok_or_else(|| Error::bad_request(PLAN_PAYMENT_REASON_UNKNOWN)),
    }
}

pub fn search(value: Option<&str>) -> Option<&str> {
    value.map(str::trim).filter(|value| !value.is_empty() && value.chars().count() <= 80)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn codes_are_lowercase_slugs() {
        assert_eq!(code(" Pro_5 ").unwrap(), "pro_5");
        assert!(code("a").is_err());
        assert!(code("has space").is_err());
    }

    #[test]
    fn limits_and_prices_are_bounded() {
        assert!(limit(0).is_err());
        assert!(limit(25).is_ok());
        assert!(price(0).is_err());
        assert!(price(45_000).is_ok());
    }

    #[test]
    fn rejection_needs_a_known_reason() {
        assert!(rejection_reason(Decision::Reject, None).is_err());
        assert!(rejection_reason(Decision::Reject, Some("NOPE")).is_err());
        assert!(rejection_reason(Decision::Reject, Some("OTHER")).is_ok());
        assert_eq!(rejection_reason(Decision::Approve, None).unwrap(), None);
    }
}
