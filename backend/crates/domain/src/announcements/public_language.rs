use axum::http::{header::ACCEPT_LANGUAGE, HeaderMap};
use serde::Deserialize;
use utoipa::IntoParams;

pub const BASE_LANGUAGE: &str = "en";

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct LanguageQuery {
    pub lang: Option<String>,
}

fn primary(value: &str) -> Option<String> {
    let tag = value.trim().split('-').next().unwrap_or("").to_ascii_lowercase();
    ((2..=3).contains(&tag.len()) && tag.chars().all(|c| c.is_ascii_lowercase())).then_some(tag)
}

pub fn resolve(query_lang: Option<&str>, headers: &HeaderMap) -> String {
    if let Some(tag) = query_lang.and_then(primary) {
        return tag;
    }
    headers
        .get(ACCEPT_LANGUAGE)
        .and_then(|value| value.to_str().ok())
        .into_iter()
        .flat_map(|header| header.split(','))
        .filter_map(|entry| primary(entry.split(';').next().unwrap_or("")))
        .next()
        .unwrap_or_else(|| BASE_LANGUAGE.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn headers(value: &str) -> HeaderMap {
        let mut map = HeaderMap::new();
        map.insert(ACCEPT_LANGUAGE, value.parse().unwrap());
        map
    }

    #[test]
    fn query_language_wins_over_the_header() {
        assert_eq!(resolve(Some("FR-CD"), &headers("en")), "fr");
    }

    #[test]
    fn header_order_is_respected_and_english_is_the_default() {
        assert_eq!(resolve(None, &headers("fr-CD,fr;q=0.9,en;q=0.8")), "fr");
        assert_eq!(resolve(None, &HeaderMap::new()), "en");
        assert_eq!(resolve(Some("!!"), &headers("*")), "en");
    }
}
