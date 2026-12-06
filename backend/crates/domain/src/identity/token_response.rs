use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::cookies::{self, AuthApp};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, Result};

use super::api_types::TokenResponse;
use super::session_tokens::{TokenPair, ACCESS_SECONDS, REFRESH_SECONDS};

pub(super) fn respond(headers: &HeaderMap, tokens: TokenPair, id: String) -> (HeaderMap, Json<Envelope<TokenResponse>>) {
    match AuthApp::from_headers(headers) {
        Some(app) => {
            let cookies = cookies::session_headers(app, &tokens.access_token, &tokens.refresh_token, ACCESS_SECONDS, REFRESH_SECONDS);
            let empty = TokenResponse { access_token: String::new(), refresh_token: String::new() };
            (cookies, Json(Envelope::ok(empty, id)))
        }
        None => {
            let body = TokenResponse { access_token: tokens.access_token, refresh_token: tokens.refresh_token };
            (HeaderMap::new(), Json(Envelope::ok(body, id)))
        }
    }
}

pub(super) fn refresh_token(headers: &HeaderMap, supplied: &str, allowed_origins: &[String]) -> Result<String> {
    if !supplied.trim().is_empty() {
        return Ok(supplied.to_owned());
    }
    let app = AuthApp::from_headers(headers).ok_or_else(|| Error::unauthorized(codes::TOKEN_INVALID))?;
    cookies::verify_origin(headers, allowed_origins)?;
    cookies::read(headers, &app.refresh_name()).ok_or_else(|| Error::unauthorized(codes::TOKEN_INVALID))
}
