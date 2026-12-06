use kernel::error::{Error, Result};

use crate::messages::{AGENT_DECISION_INVALID, AGENT_PHONE_INVALID, AGENT_PROVIDER_INVALID};
use super::types::{PROVIDERS, PURCHASE_STATUSES};

pub fn provider(value: &str) -> Result<&'static str> {
    PROVIDERS.iter().copied().find(|candidate| *candidate == value.trim().to_uppercase()).ok_or_else(|| Error::bad_request(AGENT_PROVIDER_INVALID))
}

pub fn phone(value: &str) -> Result<String> {
    let cleaned: String = value.chars().filter(|character| !matches!(character, ' ' | '-' | '.' | '(' | ')')).collect();
    let digits = cleaned.strip_prefix('+').unwrap_or("");
    if (8..=15).contains(&digits.len()) && digits.chars().all(|character| character.is_ascii_digit()) {
        Ok(cleaned)
    } else {
        Err(Error::bad_request(AGENT_PHONE_INVALID))
    }
}

pub fn status(value: Option<&str>) -> Result<Option<&'static str>> {
    match value.map(str::trim).filter(|candidate| !candidate.is_empty()) {
        None => Ok(None),
        Some(candidate) => PURCHASE_STATUSES.iter().copied().find(|status| *status == candidate).map(Some).ok_or_else(|| Error::bad_request(AGENT_DECISION_INVALID)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalises_international_numbers() {
        assert_eq!(phone("+243 812 345 678").unwrap(), "+243812345678");
        assert!(phone("0812345678").is_err());
        assert!(phone("+24381").is_err());
    }

    #[test]
    fn knows_the_three_providers() {
        assert_eq!(provider("mpesa").unwrap(), "MPESA");
        assert!(provider("visa").is_err());
    }
}
