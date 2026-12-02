use axum::http::header::ACCEPT_LANGUAGE;
use axum::http::HeaderMap;

pub const DEFAULT_LANGUAGE: &str = "en";

pub fn resolve(explicit: Option<&str>, headers: &HeaderMap) -> &'static str {
    explicit
        .and_then(supported)
        .or_else(|| {
            headers
                .get(ACCEPT_LANGUAGE)
                .and_then(|value| value.to_str().ok())
                .and_then(from_header)
        })
        .unwrap_or(DEFAULT_LANGUAGE)
}

fn from_header(value: &str) -> Option<&'static str> {
    value
        .split(',')
        .filter_map(|part| part.split(';').next())
        .find_map(supported)
}

fn supported(value: &str) -> Option<&'static str> {
    let tag = value.trim().to_ascii_lowercase();
    match tag.split('-').next() {
        Some("fr") => Some("fr"),
        Some("en") => Some("en"),
        _ => None,
    }
}

pub fn pick<'a>(language: &str, english: &'a str, french: &'a str) -> &'a str {
    if language == "fr" && !french.trim().is_empty() {
        french
    } else if english.trim().is_empty() {
        french
    } else {
        english
    }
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
    fn explicit_language_wins() {
        assert_eq!(resolve(Some("fr"), &headers("en-US")), "fr");
    }

    #[test]
    fn header_is_used_without_explicit_language() {
        assert_eq!(resolve(None, &headers("fr-CD,fr;q=0.9,en;q=0.8")), "fr");
        assert_eq!(resolve(None, &headers("de,en;q=0.5")), "en");
    }

    #[test]
    fn unknown_languages_fall_back_to_english() {
        assert_eq!(resolve(Some("de"), &HeaderMap::new()), "en");
        assert_eq!(resolve(None, &HeaderMap::new()), "en");
    }

    #[test]
    fn pick_falls_back_to_the_other_language_when_empty() {
        assert_eq!(pick("fr", "Goma", ""), "Goma");
        assert_eq!(pick("en", "", "Goma"), "Goma");
        assert_eq!(pick("fr", "Lakeshore", "Bord du lac"), "Bord du lac");
    }
}
