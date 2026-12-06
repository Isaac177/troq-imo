use kernel::error::{Error, Result};
use serde_json::json;

use super::types::{MAX_AMOUNT_CDF, MIN_AMOUNT_CDF, PROVIDERS};
use crate::billing::messages::{TOPUP_AMOUNT_INVALID, TOPUP_PHONE_INVALID, TOPUP_PROVIDER_INVALID};

pub fn amount(value: i64) -> Result<i64> {
    if (MIN_AMOUNT_CDF..=MAX_AMOUNT_CDF).contains(&value) {
        Ok(value)
    } else {
        Err(Error::bad_request(TOPUP_AMOUNT_INVALID).with_params(json!({ "min": MIN_AMOUNT_CDF, "max": MAX_AMOUNT_CDF })))
    }
}

pub fn provider(value: &str) -> Result<&'static str> {
    let wanted = value.trim().to_uppercase();
    PROVIDERS.iter().copied().find(|candidate| *candidate == wanted).ok_or_else(|| Error::bad_request(TOPUP_PROVIDER_INVALID))
}

pub fn phone(value: &str) -> Result<String> {
    let digits: String = value.chars().filter(|character| !matches!(character, ' ' | '-' | '.' | '(' | ')')).collect();
    let body = digits.strip_prefix('+').unwrap_or("");
    if (8..=15).contains(&body.len()) && body.chars().all(|character| character.is_ascii_digit()) {
        Ok(digits)
    } else {
        Err(Error::bad_request(TOPUP_PHONE_INVALID))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn amounts_stay_inside_the_limits() {
        assert!(amount(999).is_err());
        assert!(amount(1_000).is_ok());
        assert!(amount(5_000_000).is_ok());
        assert!(amount(5_000_001).is_err());
    }

    #[test]
    fn providers_and_phones_are_normalised() {
        assert_eq!(provider(" mpesa ").unwrap(), "MPESA");
        assert!(provider("visa").is_err());
        assert_eq!(phone("+243 812-345-678").unwrap(), "+243812345678");
        assert!(phone("0812345678").is_err());
    }
}
