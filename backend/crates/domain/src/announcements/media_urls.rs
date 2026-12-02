use std::collections::HashMap;

use kernel::storage::Storage;
use serde_json::Value;

use super::media_derivatives::{Derivative, DerivativeSet};
use crate::properties::media::image_url;

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Resolved {
    pub url: Option<String>,
    pub thumbnail_url: Option<String>,
    pub card_url: Option<String>,
    pub srcset: String,
    pub width: Option<i32>,
    pub height: Option<i32>,
}

pub fn from_derivatives(
    base: &str,
    set: &DerivativeSet,
    width: Option<i32>,
    height: Option<i32>,
) -> Option<Resolved> {
    if !set.is_complete() {
        return None;
    }
    let (thumbnail, card, detail) = (set.thumbnail.as_ref()?, set.card.as_ref()?, set.detail.as_ref()?);
    let url_of = |item: &Derivative| kernel::storage::public_url(base, &item.key);
    let srcset = [thumbnail, card, detail]
        .iter()
        .map(|item| format!("{} {}w", url_of(item), item.width))
        .collect::<Vec<_>>()
        .join(", ");
    Some(Resolved {
        url: Some(url_of(detail)),
        thumbnail_url: Some(url_of(thumbnail)),
        card_url: Some(url_of(card)),
        srcset,
        width: width.or(Some(detail.width as i32)),
        height: height.or(Some(detail.height as i32)),
    })
}

pub fn card_url_from(base: &str, derivatives: &Value) -> Option<String> {
    let set = DerivativeSet::from_value(derivatives);
    if !set.is_complete() {
        return None;
    }
    set.card.as_ref().map(|item| kernel::storage::public_url(base, &item.key))
}

async fn original(storage: &Storage, key: &str) -> Option<String> {
    match image_url(storage, key).await {
        Ok(url) => Some(url),
        Err(error) => {
            tracing::warn!(error = %error, "listing photo url unavailable");
            None
        }
    }
}

pub async fn resolve(
    storage: &Storage,
    storage_key: Option<&str>,
    derivatives: &Value,
    width: Option<i32>,
    height: Option<i32>,
) -> Resolved {
    let set = DerivativeSet::from_value(derivatives);
    if let Some(resolved) = from_derivatives(storage.public_base_url(), &set, width, height) {
        return resolved;
    }
    let url = match storage_key {
        Some(key) => original(storage, key).await,
        None => None,
    };
    Resolved {
        thumbnail_url: url.clone(),
        card_url: url.clone(),
        url,
        srcset: String::new(),
        width,
        height,
    }
}

pub async fn card_urls(
    storage: &Storage,
    rows: Vec<(String, Option<String>, Value)>,
) -> HashMap<String, String> {
    let mut urls = HashMap::with_capacity(rows.len());
    for (listing_id, storage_key, derivatives) in rows {
        let url = match card_url_from(storage.public_base_url(), &derivatives) {
            Some(url) => Some(url),
            None => match storage_key.as_deref() {
                Some(key) => original(storage, key).await,
                None => None,
            },
        };
        if let Some(url) = url {
            urls.insert(listing_id, url);
        }
    }
    urls
}

pub fn pick_alt(lang: &str, alt_en: &str, alt_fr: &str) -> String {
    let (first, second) = if lang == "fr" { (alt_fr, alt_en) } else { (alt_en, alt_fr) };
    if first.is_empty() { second.to_string() } else { first.to_string() }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::announcements::media_derivatives::{derivative_key, Size};
    use serde_json::json;

    fn full_set() -> DerivativeSet {
        let mut set = DerivativeSet::default();
        for (size, width) in [(Size::Thumbnail, 320), (Size::Card, 640), (Size::Detail, 1600)] {
            set.set(size, Derivative { key: derivative_key("public/goma/l/a", size), width, height: width / 2, bytes: 1 });
        }
        set
    }

    #[test]
    fn complete_sets_resolve_to_permanent_urls() {
        let resolved = from_derivatives("https://media.example/", &full_set(), Some(4000), Some(3000)).unwrap();
        assert_eq!(resolved.url.as_deref(), Some("https://media.example/public/goma/l/a-detail.webp"));
        assert_eq!(resolved.card_url.as_deref(), Some("https://media.example/public/goma/l/a-card.webp"));
        assert_eq!(resolved.thumbnail_url.as_deref(), Some("https://media.example/public/goma/l/a-thumbnail.webp"));
        assert_eq!((resolved.width, resolved.height), (Some(4000), Some(3000)));
        assert!(resolved.srcset.contains("a-card.webp 640w"));
        assert!(resolved.srcset.ends_with("a-detail.webp 1600w"));
    }

    #[test]
    fn missing_dimensions_fall_back_to_the_detail_size() {
        let resolved = from_derivatives("https://m", &full_set(), None, None).unwrap();
        assert_eq!((resolved.width, resolved.height), (Some(1600), Some(800)));
    }

    #[test]
    fn partial_sets_do_not_resolve() {
        assert_eq!(from_derivatives("https://m", &DerivativeSet::default(), None, None), None);
        assert_eq!(card_url_from("https://m", &json!({})), None);
    }

    #[test]
    fn card_url_reads_the_jsonb_shape() {
        let value = full_set().to_value();
        assert_eq!(card_url_from("https://m", &value).as_deref(), Some("https://m/public/goma/l/a-card.webp"));
    }

    #[test]
    fn alt_text_follows_the_language_with_fallback() {
        assert_eq!(pick_alt("fr", "Kitchen", "Cuisine"), "Cuisine");
        assert_eq!(pick_alt("en", "Kitchen", "Cuisine"), "Kitchen");
        assert_eq!(pick_alt("fr", "Kitchen", ""), "Kitchen");
        assert_eq!(pick_alt("en", "", "Cuisine"), "Cuisine");
    }
}
