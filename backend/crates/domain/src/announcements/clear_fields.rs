use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::OFFER_INVALID_FIELD;

const CLEARABLE: [&str; 6] = [
    "areaSqm",
    "plotAreaSqm",
    "bedrooms",
    "bathrooms",
    "rooms",
    "documentType",
];

pub fn validate(fields: &[String]) -> Result<()> {
    match fields
        .iter()
        .find(|field| !CLEARABLE.contains(&field.as_str()))
    {
        Some(field) => Err(Error::bad_request(OFFER_INVALID_FIELD)
            .with_params(json!({ "field": field, "reason": "invalid" }))),
        None => Ok(()),
    }
}
