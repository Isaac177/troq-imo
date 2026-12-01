use kernel::error::{Error, Result};
use kernel::Money;
use serde_json::json;

use super::messages::{
    OFFER_GUIDANCE_TOO_LONG, OFFER_INVALID_FIELD, OFFER_INVALID_KIND, OFFER_INVALID_PRICE,
    OFFER_INVALID_SORT, OFFER_INVALID_STATUS, OFFER_MESSAGE_BODY_INVALID, OFFER_REASON_NOT_ALLOWED,
    OFFER_REASON_REQUIRED, OFFER_REASON_UNKNOWN, OFFER_REPORT_NOTE_TOO_LONG, OFFER_REPORT_REASON_UNKNOWN,
    OFFER_REPORT_STATUS_INVALID, OFFER_TITLE_REQUIRED,
};
use super::types::{
    ANNOUNCEMENT_KINDS, CHANGES_REQUESTED, MODERATION_REASONS, MONTH, ONE_TIME, OWNER_STATUSES, RENT_LONG,
    REPORT_REASONS, REPORT_STATUSES, REJECTED,
};

pub const TITLE_LIMIT: usize = 160;
pub const DESCRIPTION_LIMIT: usize = 5000;
pub const GUIDANCE_LIMIT: usize = 1000;
pub const MESSAGE_LIMIT: usize = 2000;
pub const REPORT_NOTE_LIMIT: usize = 500;
pub const DOCUMENT_TYPE_LIMIT: usize = 40;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Sort {
    Newest,
    Relevance,
    PriceAsc,
    PriceDesc,
}

impl Sort {
    pub fn order_by(self) -> &'static str {
        match self {
            Self::Newest | Self::Relevance => "o.published_at DESC NULLS LAST, o.id",
            Self::PriceAsc => "o.price_cdf ASC NULLS LAST, o.id",
            Self::PriceDesc => "o.price_cdf DESC NULLS LAST, o.id",
        }
    }
}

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

pub fn kind(value: &str) -> Result<&'static str> {
    ANNOUNCEMENT_KINDS
        .into_iter()
        .find(|kind| *kind == value.trim())
        .ok_or_else(|| Error::bad_request(OFFER_INVALID_KIND).with_params(json!({ "allowed": ANNOUNCEMENT_KINDS })))
}

pub fn optional_kind(value: Option<&str>) -> Result<Option<&'static str>> {
    value.map(kind).transpose()
}

pub fn period_for(kind: &str) -> &'static str {
    match kind {
        RENT_LONG => MONTH,
        _ => ONE_TIME,
    }
}

pub fn price(value: &str) -> Result<i64> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return Ok(0);
    }
    Money::parse(trimmed)
        .map(|money| money.minor())
        .map_err(|_| Error::bad_request(OFFER_INVALID_PRICE))
}

pub fn price_value(value: &str, on_request: bool) -> Result<Option<i64>> {
    if on_request {
        return Ok(None);
    }
    price(value).map(Some)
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

pub fn sort(value: Option<&str>) -> Result<Sort> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None | Some("newest") => Ok(Sort::Newest),
        Some("relevance") => Ok(Sort::Relevance),
        Some("price_asc") => Ok(Sort::PriceAsc),
        Some("price_desc") => Ok(Sort::PriceDesc),
        Some(_) => Err(Error::bad_request(OFFER_INVALID_SORT)
            .with_params(json!({ "allowed": ["newest", "relevance", "price_asc", "price_desc"] }))),
    }
}

pub fn title(field: &str, value: &str, required: bool) -> Result<String> {
    let trimmed = value.trim();
    if required && trimmed.is_empty() {
        return Err(Error::bad_request(OFFER_TITLE_REQUIRED).with_params(json!({ "field": field })));
    }
    if trimmed.chars().count() > TITLE_LIMIT {
        return Err(field_error(field, "too_long").with_params(json!({ "field": field, "max": TITLE_LIMIT })));
    }
    Ok(trimmed.to_string())
}

pub fn description(field: &str, value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.chars().count() > DESCRIPTION_LIMIT {
        return Err(field_error(field, "too_long").with_params(json!({ "field": field, "max": DESCRIPTION_LIMIT })));
    }
    Ok(trimmed.to_string())
}

pub fn document_type(value: Option<&str>) -> Result<Option<String>> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(text) if text.chars().count() <= DOCUMENT_TYPE_LIMIT => Ok(Some(text.to_string())),
        Some(_) => Err(field_error("documentType", "too_long").with_params(json!({ "max": DOCUMENT_TYPE_LIMIT }))),
    }
}

pub fn measure(field: &str, value: Option<f64>) -> Result<Option<f64>> {
    match value {
        None => Ok(None),
        Some(number) if number.is_finite() && number >= 0.0 => Ok(Some(number)),
        Some(_) => Err(field_error(field, "invalid")),
    }
}

pub fn count(field: &str, value: Option<i16>) -> Result<Option<i16>> {
    match value {
        None => Ok(None),
        Some(number) if number >= 0 => Ok(Some(number)),
        Some(_) => Err(field_error(field, "invalid")),
    }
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

pub fn report_reason(value: &str) -> Result<&'static str> {
    REPORT_REASONS
        .into_iter()
        .find(|code| *code == value.trim())
        .ok_or_else(|| Error::bad_request(OFFER_REPORT_REASON_UNKNOWN).with_params(json!({ "allowed": REPORT_REASONS })))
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

pub fn optional_report_reason(value: Option<&str>) -> Result<Option<&'static str>> {
    value.map(report_reason).transpose()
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
    fn kinds_map_to_their_price_periods() {
        assert_eq!(kind("sale").unwrap(), "sale");
        assert_eq!(period_for("sale"), ONE_TIME);
        assert_eq!(period_for(RENT_LONG), MONTH);
        assert!(kind("rent_nightly").is_err());
    }

    #[test]
    fn prices_are_cdf_minor_units() {
        assert_eq!(price("1200").unwrap(), 120_000);
        assert_eq!(price("1200.50").unwrap(), 120_050);
        assert_eq!(price("  ").unwrap(), 0);
        assert!(price("-1").is_err());
        assert!(price("abc").is_err());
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

    #[test]
    fn text_and_like_inputs_are_bounded() {
        assert_eq!(title("titleEn", "  Villa  ", true).unwrap(), "Villa");
        assert!(title("titleEn", "  ", true).is_err());
        assert_eq!(description("descriptionEn", " a ").unwrap(), "a");
        assert_eq!(clean_search(Some(" ")), None);
        assert_eq!(sort(Some("price_desc")).unwrap(), Sort::PriceDesc);
        assert!(sort(Some("cheap")).is_err());
    }
}
