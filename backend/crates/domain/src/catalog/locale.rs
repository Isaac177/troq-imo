use std::collections::HashMap;

use axum::http::{header::ACCEPT_LANGUAGE, HeaderMap};

pub const BASE_LOCALE: &str = "en";

pub fn is_locale(value: &str) -> bool {
    let parts: Vec<&str> = value.split('-').collect();
    let primary_ok = (2..=3).contains(&parts[0].len()) && parts[0].chars().all(|c| c.is_ascii_lowercase());
    let region_ok = parts.len() <= 2
        && parts.iter().skip(1).all(|part| (2..=8).contains(&part.len()) && part.chars().all(|c| c.is_ascii_alphanumeric()));
    primary_ok && region_ok
}

pub fn resolve(query_lang: Option<&str>, accept_language: Option<&str>) -> String {
    if let Some(lang) = query_lang.map(primary_subtag).filter(|lang| is_locale(lang)) {
        return lang;
    }
    accept_language
        .into_iter()
        .flat_map(|header| header.split(','))
        .map(|entry| primary_subtag(entry.split(';').next().unwrap_or("")))
        .find(|lang| is_locale(lang))
        .unwrap_or_else(|| BASE_LOCALE.to_string())
}

pub fn accept(headers: &HeaderMap) -> Option<&str> {
    headers.get(ACCEPT_LANGUAGE).and_then(|value| value.to_str().ok())
}

pub fn from_headers(query_lang: Option<&str>, headers: &HeaderMap) -> String {
    resolve(query_lang, accept(headers))
}

fn primary_subtag(value: &str) -> String {
    value.trim().split('-').next().unwrap_or("").to_ascii_lowercase()
}

pub fn pick<'a>(values: &'a HashMap<String, String>, lang: &str) -> Option<&'a String> {
    values
        .get(lang)
        .or_else(|| values.get(BASE_LOCALE))
        .or_else(|| values.iter().min_by(|a, b| a.0.cmp(b.0)).map(|(_, value)| value))
}

pub fn pick_or_empty(values: &HashMap<String, String>, lang: &str) -> String {
    pick(values, lang).cloned().unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn query_language_wins_over_the_header() {
        assert_eq!(resolve(Some("fr"), Some("en-US,en;q=0.9")), "fr");
        assert_eq!(resolve(Some("FR-CD"), None), "fr");
    }

    #[test]
    fn header_is_used_in_order_and_defaults_to_english() {
        assert_eq!(resolve(None, Some("fr-CD,fr;q=0.9,en;q=0.8")), "fr");
        assert_eq!(resolve(None, Some("sw;q=0.5")), "sw");
        assert_eq!(resolve(None, None), "en");
        assert_eq!(resolve(Some("!!"), Some("*")), "en");
    }

    #[test]
    fn pick_falls_back_to_english_then_any() {
        let mut values = HashMap::new();
        values.insert("en".to_string(), "Cars".to_string());
        values.insert("fr".to_string(), "Voitures".to_string());
        assert_eq!(pick_or_empty(&values, "fr"), "Voitures");
        assert_eq!(pick_or_empty(&values, "sw"), "Cars");
        values.remove("en");
        assert_eq!(pick_or_empty(&values, "sw"), "Voitures");
        assert_eq!(pick_or_empty(&HashMap::new(), "en"), "");
    }

    #[test]
    fn locale_shape_is_checked() {
        assert!(is_locale("en"));
        assert!(is_locale("fr-CD"));
        assert!(!is_locale("EN"));
        assert!(!is_locale("e"));
        assert!(!is_locale("english"));
    }
}
