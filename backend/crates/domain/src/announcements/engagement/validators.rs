use kernel::error::{Error, ErrorCode, Result};

use super::types::{EngagementRow, RecordEngagementInput, ValidEngagement};

pub const ENGAGEMENT_INVALID: ErrorCode = ErrorCode::new("ENGAGEMENT_INVALID");

const MAX_EVENTS: usize = 8;
const MAX_DWELL_MS: i64 = 1_800_000;
const MAX_GALLERY: i64 = 200;
const MAX_DEPTH: i64 = 100;
pub(super) const EVENT_TYPES: [&str; 6] = ["IMPRESSION", "VIEW", "DWELL", "GALLERY", "SCROLL", "SHARE"];
pub(super) const SOURCES: [&str; 5] = ["SEARCH", "DIRECT", "SHARE", "SOCIAL", "EXTERNAL"];
pub(super) const DEVICES: [&str; 3] = ["MOBILE", "TABLET", "DESKTOP"];
const AUTOMATED: [&str; 8] = ["bot", "crawl", "spider", "slurp", "headless", "lighthouse", "preview", "monitor"];

fn token(value: &str) -> bool {
    (8..=64).contains(&value.len())
        && value
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || character == '-' || character == '_')
}

fn pick(value: &Option<String>, allowed: &[&'static str]) -> Option<&'static str> {
    let text = value.as_deref()?.trim().to_ascii_uppercase();
    allowed.iter().copied().find(|item| *item == text)
}

fn clamp(event_type: &str, value: Option<i64>) -> i32 {
    let raw = value.unwrap_or(0).max(0);
    let limit = match event_type {
        "DWELL" => MAX_DWELL_MS,
        "GALLERY" => MAX_GALLERY,
        "SCROLL" => MAX_DEPTH,
        _ => 0,
    };
    raw.min(limit) as i32
}

pub fn is_automated(user_agent: &str) -> bool {
    let lowered = user_agent.to_ascii_lowercase();
    user_agent.is_empty() || AUTOMATED.iter().any(|marker| lowered.contains(marker))
}

pub fn validate(input: RecordEngagementInput) -> Result<ValidEngagement> {
    if !token(&input.visitor_id) || !token(&input.session_id) {
        return Err(Error::bad_request(ENGAGEMENT_INVALID));
    }
    if input.events.is_empty() || input.events.len() > MAX_EVENTS {
        return Err(Error::bad_request(ENGAGEMENT_INVALID));
    }
    let mut rows = Vec::with_capacity(input.events.len());
    for event in &input.events {
        let Some(event_type) = EVENT_TYPES.iter().copied().find(|item| *item == event.event_type) else {
            return Err(Error::bad_request(ENGAGEMENT_INVALID));
        };
        rows.push(EngagementRow { event_type, value: clamp(event_type, event.value) });
    }
    Ok(ValidEngagement {
        source: pick(&input.source, &SOURCES),
        device: pick(&input.device, &DEVICES),
        visitor_id: input.visitor_id,
        session_id: input.session_id,
        rows,
    })
}
