use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::SEARCH_QUERY_INVALID;

const MAX_PAIRS: usize = 80;
const MAX_VALUE_LEN: usize = 200;
const MAX_LIST: usize = 20;

#[derive(Debug, Default, Clone)]
pub struct RawParams {
    pub q: Option<String>,
    pub types: Option<String>,
    pub category: Option<String>,
    pub region: Option<String>,
    pub price_min: Option<String>,
    pub price_max: Option<String>,
    pub currency: Option<String>,
    pub sort: Option<String>,
    pub page: Option<String>,
    pub page_size: Option<String>,
    pub lat: Option<String>,
    pub lon: Option<String>,
    pub radius_km: Option<String>,
    pub lang: Option<String>,
    pub seller: Option<String>,
    pub posted_within: Option<String>,
    pub badge: Option<String>,
    pub attributes: Vec<(String, String)>,
}

pub fn invalid(field: &str, reason: &str) -> Error {
    Error::bad_request(SEARCH_QUERY_INVALID).with_params(json!({ "field": field, "reason": reason }))
}

impl RawParams {
    pub fn from_pairs(pairs: Vec<(String, String)>) -> Result<Self> {
        if pairs.len() > MAX_PAIRS {
            return Err(invalid("query", "too_many"));
        }
        let mut raw = Self::default();
        for (key, value) in pairs {
            if value.chars().count() > MAX_VALUE_LEN {
                return Err(invalid(&key, "too_long"));
            }
            let slot = match key.as_str() {
                "q" => &mut raw.q,
                "type" => &mut raw.types,
                "category" => &mut raw.category,
                "region" => &mut raw.region,
                "price_min" => &mut raw.price_min,
                "price_max" => &mut raw.price_max,
                "currency" => &mut raw.currency,
                "sort" => &mut raw.sort,
                "page" => &mut raw.page,
                "pageSize" => &mut raw.page_size,
                "lat" => &mut raw.lat,
                "lon" => &mut raw.lon,
                "radius_km" => &mut raw.radius_km,
                "lang" => &mut raw.lang,
                "seller" => &mut raw.seller,
                "posted_within" => &mut raw.posted_within,
                "badge" => &mut raw.badge,
                "city" => continue,
                _ => {
                    if raw.attributes.iter().any(|(existing, _)| existing == &key) {
                        return Err(invalid(&key, "duplicate"));
                    }
                    raw.attributes.push((key, value));
                    continue;
                }
            };
            if slot.is_some() {
                return Err(invalid(&key, "duplicate"));
            }
            *slot = Some(value);
        }
        Ok(raw)
    }
}

pub fn list(field: &str, raw: Option<&str>) -> Result<Vec<String>> {
    let mut out: Vec<String> = Vec::new();
    for part in raw.unwrap_or("").split(',') {
        let value = part.trim();
        if value.is_empty() || out.iter().any(|existing| existing == value) {
            continue;
        }
        out.push(value.to_string());
    }
    if out.len() > MAX_LIST {
        return Err(invalid(field, "too_many"));
    }
    Ok(out)
}

pub fn number(field: &str, raw: Option<&str>) -> Result<Option<f64>> {
    match raw.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some(text) => text
            .parse::<f64>()
            .ok()
            .filter(|value| value.is_finite())
            .map(Some)
            .ok_or_else(|| invalid(field, "invalid")),
    }
}

pub fn amount(field: &str, raw: Option<&str>) -> Result<Option<i64>> {
    match raw.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some(text) => text
            .parse::<i64>()
            .ok()
            .filter(|value| *value >= 0)
            .map(Some)
            .ok_or_else(|| invalid(field, "invalid")),
    }
}

pub fn whole(field: &str, raw: Option<&str>) -> Result<Option<u32>> {
    match raw.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some(text) => text.parse::<u32>().map(Some).map_err(|_| invalid(field, "invalid")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pairs(items: &[(&str, &str)]) -> Vec<(String, String)> {
        items.iter().map(|(key, value)| (key.to_string(), value.to_string())).collect()
    }

    #[test]
    fn reserved_and_attribute_keys_are_separated() {
        let raw = RawParams::from_pairs(pairs(&[("q", "toyota"), ("bedrooms", "2,3"), ("price_max", "100"), ("city", "GOMA")])).unwrap();
        assert_eq!(raw.q.as_deref(), Some("toyota"));
        assert_eq!(raw.price_max.as_deref(), Some("100"));
        assert_eq!(raw.attributes, vec![("bedrooms".to_string(), "2,3".to_string())]);
    }

    #[test]
    fn duplicates_and_oversized_values_are_rejected() {
        assert!(RawParams::from_pairs(pairs(&[("q", "a"), ("q", "b")])).is_err());
        assert!(RawParams::from_pairs(pairs(&[("year", "1"), ("year", "2")])).is_err());
        assert!(RawParams::from_pairs(pairs(&[("q", &"x".repeat(201))])).is_err());
    }

    #[test]
    fn lists_numbers_and_amounts_parse() {
        assert_eq!(list("type", Some("SELL, WANTED,SELL,")).unwrap(), vec!["SELL", "WANTED"]);
        assert_eq!(amount("price_min", Some("1500")).unwrap(), Some(1500));
        assert!(amount("price_min", Some("-3")).is_err());
        assert!(number("lat", Some("abc")).is_err());
        assert_eq!(number("lat", Some(" -1.6 ")).unwrap(), Some(-1.6));
        assert_eq!(whole("page", None).unwrap(), None);
    }
}
