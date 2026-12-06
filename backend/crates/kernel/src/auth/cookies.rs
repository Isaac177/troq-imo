use std::sync::OnceLock;

use axum::http::header::{COOKIE, ORIGIN, SET_COOKIE, UPGRADE};
use axum::http::request::Parts;
use axum::http::{HeaderMap, HeaderValue};

use crate::config::optional;
use crate::error::codes::AUTH_REQUIRED;
use crate::error::{Error, Result};

pub const APP_HEADER: &str = "x-auth-app";
const APPS: [&str; 3] = ["web", "owner", "admin"];
const REFRESH_PATH: &str = "/api/public/auth";

struct Policy {
    secure: bool,
    domain: Option<String>,
}

fn policy() -> &'static Policy {
    static POLICY: OnceLock<Policy> = OnceLock::new();
    POLICY.get_or_init(|| Policy {
        secure: !matches!(optional("AUTH_COOKIE_SECURE").as_deref(), Some("false" | "0")),
        domain: optional("AUTH_COOKIE_DOMAIN").filter(|value| !value.trim().is_empty()),
    })
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AuthApp(&'static str);

impl AuthApp {
    pub fn parse(value: &str) -> Option<Self> {
        let value = value.trim();
        APPS.iter().find(|app| **app == value).map(|app| Self(app))
    }

    pub fn from_headers(headers: &HeaderMap) -> Option<Self> {
        headers.get(APP_HEADER).and_then(|value| value.to_str().ok()).and_then(Self::parse)
    }

    pub fn from_parts(parts: &Parts) -> Option<Self> {
        Self::from_headers(&parts.headers).or_else(|| {
            parts.uri.query().and_then(|query| {
                query.split('&').find_map(|pair| pair.strip_prefix("app=")).and_then(Self::parse)
            })
        })
    }

    pub fn access_name(self) -> String {
        format!("mg_{}_access", self.0)
    }

    pub fn refresh_name(self) -> String {
        format!("mg_{}_refresh", self.0)
    }
}

pub fn read(headers: &HeaderMap, name: &str) -> Option<String> {
    headers
        .get_all(COOKIE)
        .iter()
        .filter_map(|value| value.to_str().ok())
        .flat_map(|line| line.split(';'))
        .filter_map(|pair| pair.trim().split_once('='))
        .find(|(key, value)| *key == name && !value.is_empty())
        .map(|(_, value)| value.to_owned())
}

pub fn verify_origin(headers: &HeaderMap, allowed: &[String]) -> Result<()> {
    let origin = headers.get(ORIGIN).and_then(|value| value.to_str().ok());
    match origin {
        Some(origin) if allowed.iter().any(|known| known == origin) => Ok(()),
        _ => Err(Error::unauthorized(AUTH_REQUIRED)),
    }
}

pub fn access_from_parts(parts: &Parts, allowed_origins: &[String]) -> Result<String> {
    let app = AuthApp::from_parts(parts).ok_or_else(|| Error::unauthorized(AUTH_REQUIRED))?;
    let state_changing = !matches!(parts.method, axum::http::Method::GET | axum::http::Method::HEAD | axum::http::Method::OPTIONS)
        || parts.headers.contains_key(UPGRADE);
    if state_changing {
        verify_origin(&parts.headers, allowed_origins)?;
    }
    read(&parts.headers, &app.access_name()).ok_or_else(|| Error::unauthorized(AUTH_REQUIRED))
}

pub fn has_credentials(parts: &Parts) -> bool {
    AuthApp::from_parts(parts).is_some_and(|app| read(&parts.headers, &app.access_name()).is_some())
}

fn cookie(name: &str, value: &str, path: &str, max_age: i64) -> HeaderValue {
    let policy = policy();
    let mut text = format!("{name}={value}; Path={path}; Max-Age={max_age}; HttpOnly; SameSite=Lax");
    if policy.secure {
        text.push_str("; Secure");
    }
    if let Some(domain) = &policy.domain {
        text.push_str(&format!("; Domain={domain}"));
    }
    HeaderValue::from_str(&text).unwrap_or_else(|_| HeaderValue::from_static(""))
}

pub fn session_headers(app: AuthApp, access: &str, refresh: &str, access_seconds: i64, refresh_seconds: i64) -> HeaderMap {
    let mut headers = HeaderMap::new();
    headers.append(SET_COOKIE, cookie(&app.access_name(), access, "/", access_seconds));
    headers.append(SET_COOKIE, cookie(&app.refresh_name(), refresh, REFRESH_PATH, refresh_seconds));
    headers
}

pub fn clear_headers(app: AuthApp) -> HeaderMap {
    let mut headers = HeaderMap::new();
    headers.append(SET_COOKIE, cookie(&app.access_name(), "", "/", 0));
    headers.append(SET_COOKIE, cookie(&app.refresh_name(), "", REFRESH_PATH, 0));
    headers
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::http::Request;

    fn parts(method: &str, uri: &str, headers: &[(&str, &str)]) -> Parts {
        let mut builder = Request::builder().method(method).uri(uri);
        for (name, value) in headers {
            builder = builder.header(*name, *value);
        }
        builder.body(()).unwrap().into_parts().0
    }

    #[test]
    fn only_known_apps_are_accepted() {
        assert!(AuthApp::parse("web").is_some());
        assert!(AuthApp::parse("admin").is_some());
        assert!(AuthApp::parse("other").is_none());
    }

    #[test]
    fn cookie_is_read_by_name() {
        let parts = parts("GET", "/x", &[("cookie", "a=1; mg_web_access=tok; b=2")]);
        assert_eq!(read(&parts.headers, "mg_web_access").as_deref(), Some("tok"));
        assert_eq!(read(&parts.headers, "mg_admin_access"), None);
    }

    #[test]
    fn cookie_access_needs_app_and_matching_cookie() {
        let allowed = vec!["https://mungini.test".to_string()];
        let ok = parts("GET", "/x", &[("x-auth-app", "web"), ("cookie", "mg_web_access=tok")]);
        assert_eq!(access_from_parts(&ok, &allowed).unwrap(), "tok");
        let wrong = parts("GET", "/x", &[("x-auth-app", "admin"), ("cookie", "mg_web_access=tok")]);
        assert!(access_from_parts(&wrong, &allowed).is_err());
        let none = parts("GET", "/x", &[("cookie", "mg_web_access=tok")]);
        assert!(access_from_parts(&none, &allowed).is_err());
    }

    #[test]
    fn writes_need_an_allowed_origin() {
        let allowed = vec!["https://mungini.test".to_string()];
        let headers = [("x-auth-app", "web"), ("cookie", "mg_web_access=tok")];
        assert!(access_from_parts(&parts("POST", "/x", &headers), &allowed).is_err());
        let foreign = [("x-auth-app", "web"), ("cookie", "mg_web_access=tok"), ("origin", "https://evil.test")];
        assert!(access_from_parts(&parts("POST", "/x", &foreign), &allowed).is_err());
        let good = [("x-auth-app", "web"), ("cookie", "mg_web_access=tok"), ("origin", "https://mungini.test")];
        assert_eq!(access_from_parts(&parts("POST", "/x", &good), &allowed).unwrap(), "tok");
    }

    #[test]
    fn session_cookies_are_http_only_and_scoped() {
        let app = AuthApp::parse("web").unwrap();
        let headers = session_headers(app, "a", "r", 900, 604800);
        let values: Vec<&str> = headers.get_all(SET_COOKIE).iter().map(|value| value.to_str().unwrap()).collect();
        assert!(values[0].starts_with("mg_web_access=a; Path=/; Max-Age=900; HttpOnly; SameSite=Lax"));
        assert!(values[1].contains("Path=/api/public/auth") && values[1].contains("HttpOnly"));
        let cleared = clear_headers(app);
        assert!(cleared.get_all(SET_COOKIE).iter().all(|value| value.to_str().unwrap().contains("Max-Age=0")));
    }
}
