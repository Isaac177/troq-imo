use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{
    OFFER_KIND_CODE_INVALID, OFFER_KIND_ICON_INVALID, OFFER_KIND_NAME_INVALID,
    OFFER_KIND_STATUS_INVALID,
};
use super::types::OfferKindInput;

const MAX_NAME_LENGTH: usize = 80;
const MAX_ICON_LENGTH: usize = 48;
const MAX_CODE_LENGTH: usize = 24;
const MAX_BASE_LENGTH: usize = 21;

pub struct ValidatedOfferKind {
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
}

fn name(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > MAX_NAME_LENGTH {
        return Err(Error::bad_request(OFFER_KIND_NAME_INVALID));
    }
    Ok(trimmed.to_string())
}

fn icon(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty()
        || trimmed.len() > MAX_ICON_LENGTH
        || !trimmed.chars().all(|c| c.is_ascii_alphanumeric())
    {
        return Err(Error::bad_request(OFFER_KIND_ICON_INVALID));
    }
    Ok(trimmed.to_string())
}

pub fn validate(input: &OfferKindInput) -> Result<ValidatedOfferKind> {
    Ok(ValidatedOfferKind {
        name_en: name(&input.name_en)?,
        name_fr: name(&input.name_fr)?,
        icon: icon(&input.icon)?,
    })
}

pub fn status_filter(status: Option<&str>) -> Result<Option<bool>> {
    match status.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some("ACTIVE") => Ok(Some(true)),
        Some("RETIRED") => Ok(Some(false)),
        Some(_) => Err(Error::bad_request(OFFER_KIND_STATUS_INVALID)
            .with_params(json!({ "allowed": ["ACTIVE", "RETIRED"] }))),
    }
}

pub fn code_from_name(value: &str) -> Result<String> {
    let mut code = String::new();
    for character in value.trim().chars() {
        if character.is_ascii_alphanumeric() {
            code.push(character.to_ascii_lowercase());
        } else if !code.ends_with('_') && !code.is_empty() {
            code.push('_');
        }
    }
    let code: String = code.trim_end_matches('_').chars().take(MAX_BASE_LENGTH).collect();
    let code = code.trim_end_matches('_').to_string();
    let valid = !code.is_empty() && code.chars().next().is_some_and(|c| c.is_ascii_lowercase());
    if valid {
        Ok(code)
    } else {
        Err(Error::bad_request(OFFER_KIND_CODE_INVALID))
    }
}

pub fn existing_code(value: &str) -> Result<String> {
    let trimmed = value.trim();
    let valid = !trimmed.is_empty()
        && trimmed.len() <= MAX_CODE_LENGTH
        && trimmed.chars().next().is_some_and(|c| c.is_ascii_lowercase())
        && trimmed
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_');
    if valid {
        Ok(trimmed.to_string())
    } else {
        Err(Error::bad_request(OFFER_KIND_CODE_INVALID))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_lower_snake_codes_from_names() {
        assert_eq!(code_from_name(" Short stay ").unwrap(), "short_stay");
        assert_eq!(code_from_name("Wi-Fi 6!").unwrap(), "wi_fi_6");
        assert!(code_from_name("---").is_err());
    }

    #[test]
    fn icons_are_alphanumeric_and_names_bounded() {
        assert!(icon("CalendarClock").is_ok());
        assert!(icon("calendar-clock").is_err());
        assert!(name(&"x".repeat(81)).is_err());
    }

    #[test]
    fn existing_codes_must_be_lower_snake() {
        assert!(existing_code("rent_long").is_ok());
        assert!(existing_code("RENT_LONG").is_err());
        assert!(existing_code("1sale").is_err());
    }
}
