use kernel::error::{Error, Result};
use serde_json::json;

use super::convert::{scaled, CDF};
use super::messages::{CURRENCY_RATE_INVALID_FIELD, CURRENCY_UNSUPPORTED};

fn invalid(field: &str) -> Error {
    Error::bad_request(CURRENCY_RATE_INVALID_FIELD).with_params(json!({ "field": field }))
}

pub fn currency(value: &str) -> Result<String> {
    let value = value.trim().to_uppercase();
    if value.len() == 3 && value.chars().all(|c| c.is_ascii_uppercase()) && value != CDF {
        Ok(value)
    } else {
        Err(Error::bad_request(CURRENCY_UNSUPPORTED))
    }
}

pub fn rate(value: f64) -> Result<i64> {
    scaled(value).ok_or_else(|| invalid("cdfPerUnit"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_foreign_three_letter_codes_pass() {
        assert_eq!(currency(" usd ").unwrap(), "USD");
        assert!(currency("CDF").is_err());
        assert!(currency("US").is_err());
        assert!(currency("U5D").is_err());
    }

    #[test]
    fn rates_must_be_positive() {
        assert!(rate(2800.0).is_ok());
        assert!(rate(0.0).is_err());
    }
}
