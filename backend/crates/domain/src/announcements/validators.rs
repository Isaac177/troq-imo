use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{
    OFFER_GUIDANCE_TOO_LONG, OFFER_INVALID_FIELD, OFFER_INVALID_STATUS, OFFER_MESSAGE_BODY_INVALID,
    OFFER_REASON_NOT_ALLOWED, OFFER_REASON_REQUIRED, OFFER_REASON_UNKNOWN, OFFER_REPORT_NOTE_TOO_LONG,
    OFFER_REPORT_STATUS_INVALID,
};
use crate::catalog::vocab::LISTING_TYPES;
use super::types::{CHANGES_REQUESTED, MODERATION_REASONS, OWNER_STATUSES, REPORT_STATUSES, REJECTED};

pub const GUIDANCE_LIMIT: usize = 1000;
pub const MESSAGE_LIMIT: usize = 2000;
pub const REPORT_NOTE_LIMIT: usize = 500;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Decision {
    Approve,
    Reject,
    RequestChanges,
}

impl Decision {
    pub fn status(self) -> &'static str {
        match self {
            Self::Approve => super::types::LIVE,
            Self::Reject => REJECTED,
            Self::RequestChanges => CHANGES_REQUESTED,
        }
    }

    pub fn event(self) -> &'static str {
        match self {
            Self::Approve => "offer.approved",
            Self::Reject => "offer.rejected",
            Self::RequestChanges => "offer.changes_requested",
        }
    }
}

fn field_error(field: &str, reason: &str) -> Error {
    Error::bad_request(OFFER_INVALID_FIELD).with_params(json!({ "field": field, "reason": reason }))
}

pub fn optional_listing_type(value: Option<&str>) -> Result<()> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok(()),
        Some(code) if LISTING_TYPES.contains(&code) => Ok(()),
        Some(_) => Err(field_error("listingType", "invalid")),
    }
}

pub fn status(value: &str) -> Result<&str> {
    let trimmed = value.trim();
    OWNER_STATUSES
        .into_iter()
        .find(|status| *status == trimmed)
        .ok_or_else(|| Error::bad_request(OFFER_INVALID_STATUS).with_params(json!({ "allowed": OWNER_STATUSES })))
}

pub fn optional_status(value: Option<&str>) -> Result<Option<&str>> {
    value.map(status).transpose()
}

pub fn decision(value: &str) -> Result<Decision> {
    match value.trim() {
        "APPROVED" => Ok(Decision::Approve),
        "REJECTED" => Ok(Decision::Reject),
        "CHANGES_REQUESTED" => Ok(Decision::RequestChanges),
        _ => Err(Error::bad_request(crate::announcements::messages::OFFER_INVALID_DECISION)
            .with_params(json!({ "allowed": ["APPROVED", "REJECTED", "CHANGES_REQUESTED"] }))),
    }
}

pub fn reason_code(decision: Decision, value: Option<&str>) -> Result<Option<&'static str>> {
    let found = match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => None,
        Some(code) => Some(
            MODERATION_REASONS
                .into_iter()
                .find(|known| *known == code)
                .ok_or_else(|| {
                    Error::bad_request(OFFER_REASON_UNKNOWN).with_params(json!({ "allowed": MODERATION_REASONS }))
                })?,
        ),
    };
    match (decision, found) {
        (Decision::Approve, None) => Ok(None),
        (Decision::Approve, Some(_)) => Err(Error::bad_request(OFFER_REASON_NOT_ALLOWED)),
        (_, Some(code)) => Ok(Some(code)),
        (_, None) => Err(Error::bad_request(OFFER_REASON_REQUIRED)),
    }
}

pub fn guidance(value: Option<String>) -> Result<Option<String>> {
    match value.map(|text| text.trim().to_string()).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(text) if text.chars().count() <= GUIDANCE_LIMIT => Ok(Some(text)),
        Some(_) => Err(Error::bad_request(OFFER_GUIDANCE_TOO_LONG).with_params(json!({ "max": GUIDANCE_LIMIT }))),
    }
}

pub fn message_body(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > MESSAGE_LIMIT {
        return Err(Error::bad_request(OFFER_MESSAGE_BODY_INVALID).with_params(json!({ "max": MESSAGE_LIMIT })));
    }
    Ok(trimmed.to_string())
}

pub fn report_note(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.chars().count() > REPORT_NOTE_LIMIT {
        return Err(Error::bad_request(OFFER_REPORT_NOTE_TOO_LONG).with_params(json!({ "max": REPORT_NOTE_LIMIT })));
    }
    Ok(trimmed.to_string())
}

pub fn report_status(value: &str) -> Result<&'static str> {
    REPORT_STATUSES
        .into_iter()
        .find(|status| *status == value.trim())
        .ok_or_else(|| Error::bad_request(OFFER_REPORT_STATUS_INVALID).with_params(json!({ "allowed": REPORT_STATUSES })))
}

pub fn optional_report_status(value: Option<&str>) -> Result<Option<&'static str>> {
    value.map(report_status).transpose()
}

pub fn clean_search(value: Option<&str>) -> Option<&str> {
    value.map(str::trim).filter(|text| !text.is_empty())
}

pub fn escape_like(value: &str) -> String {
    value.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn listing_type_filter_accepts_catalog_codes_only() {
        assert!(optional_listing_type(None).is_ok());
        assert!(optional_listing_type(Some(" ")).is_ok());
        assert!(optional_listing_type(Some("RENT_SHORT")).is_ok());
        assert!(optional_listing_type(Some("rent_short")).is_err());
    }

    #[test]
    fn decisions_carry_reason_rules() {
        assert!(reason_code(Decision::Approve, None).unwrap().is_none());
        assert!(reason_code(Decision::Approve, Some("OTHER")).is_err());
        assert_eq!(reason_code(Decision::Reject, Some("DUPLICATE")).unwrap(), Some("DUPLICATE"));
        assert!(reason_code(Decision::RequestChanges, None).is_err());
        assert!(decision("APPROVED").is_ok());
        assert!(decision("APPROVE").is_err());
    }
}
