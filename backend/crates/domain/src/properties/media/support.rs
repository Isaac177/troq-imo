use kernel::error::{Error, Result};
use serde_json::json;

use super::validation::clean_alt_text;
use crate::properties::messages::{MEDIA_ALT_TEXT_TOO_LONG, MEDIA_CLIENT_KEY_INVALID};

const MAX_CLIENT_KEY_LENGTH: usize = 100;

pub fn alt_text(value: &str) -> Result<String> {
    clean_alt_text(value).map_err(|_| Error::bad_request(MEDIA_ALT_TEXT_TOO_LONG))
}

pub fn client_key(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.len() > MAX_CLIENT_KEY_LENGTH {
        return Err(Error::bad_request(MEDIA_CLIENT_KEY_INVALID)
            .with_params(json!({ "max": MAX_CLIENT_KEY_LENGTH })));
    }
    Ok(trimmed.to_string())
}
