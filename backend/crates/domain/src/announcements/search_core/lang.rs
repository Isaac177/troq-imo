use std::collections::HashMap;

use axum::http::{header::ACCEPT_LANGUAGE, HeaderMap};

pub const BASE_LANG: &str = "en";

fn primary(value: &str) -> String {
    value.trim().split('-').next().unwrap_or("").to_ascii_lowercase()
}

fn valid(value: &str) -> bool {
    (2..=3).contains(&value.len()) && value.chars().all(|character| character.is_ascii_lowercase())
}

pub fn resolve(explicit: Option<&str>, headers: &HeaderMap) -> String {
    if let Some(lang) = explicit.map(primary).filter(|lang| valid(lang)) {
        return lang;
    }
    headers
        .get(ACCEPT_LANGUAGE)
        .and_then(|value| value.to_str().ok())
        .into_iter()
        .flat_map(|header| header.split(','))
        .map(|entry| primary(entry.split(';').next().unwrap_or("")))
        .find(|lang| valid(lang))
        .unwrap_or_else(|| BASE_LANG.to_string())
}

pub fn pick(labels: &HashMap<String, String>, lang: &str) -> Option<String> {
    labels
        .get(lang)
        .or_else(|| labels.get(BASE_LANG))
        .or_else(|| labels.iter().min_by(|a, b| a.0.cmp(b.0)).map(|(_, value)| value))
        .cloned()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn explicit_language_wins_then_header_then_english() {
        let mut headers = HeaderMap::new();
        headers.insert(ACCEPT_LANGUAGE, "fr-CD,fr;q=0.9".parse().unwrap());
        assert_eq!(resolve(Some("sw"), &headers), "sw");
        assert_eq!(resolve(None, &headers), "fr");
        assert_eq!(resolve(Some("!!"), &HeaderMap::new()), "en");
    }

    #[test]
    fn pick_falls_back_to_english_then_any() {
        let labels = HashMap::from([("en".to_string(), "Cars".to_string()), ("fr".to_string(), "Voitures".to_string())]);
        assert_eq!(pick(&labels, "fr").as_deref(), Some("Voitures"));
        assert_eq!(pick(&labels, "sw").as_deref(), Some("Cars"));
        assert_eq!(pick(&HashMap::new(), "en"), None);
    }
}
