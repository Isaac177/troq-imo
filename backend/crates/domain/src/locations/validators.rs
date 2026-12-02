use kernel::error::{Error, ErrorCode, Result};
use kernel::timezone::{offset_for_timezone, SUPPORTED_TIMEZONES};
use serde_json::json;

use super::messages::{
    CITY_FIELD_INVALID, CITY_TIMEZONE_UNSUPPORTED, REGION_FIELD_INVALID, REGION_LEVEL_INVALID,
    REGION_PARENT_INVALID,
};
use super::types::BoundsView;

pub const LEVEL_CITY: &str = "CITY";
pub const LEVEL_COMMUNE: &str = "COMMUNE";
pub const LEVEL_NEIGHBORHOOD: &str = "NEIGHBORHOOD";
pub const LEVELS: [&str; 3] = [LEVEL_CITY, LEVEL_COMMUNE, LEVEL_NEIGHBORHOOD];

const MAX_NAME_CHARS: usize = 120;
const MAX_ALIASES: usize = 20;
const MAX_ALIAS_CHARS: usize = 120;
const MAX_SLUG_CHARS: usize = 80;

fn invalid(code: ErrorCode, field: &str) -> Error {
    Error::bad_request(code).with_params(json!({ "field": field }))
}

pub fn city_code(value: &str) -> Result<String> {
    let code = value.trim().to_ascii_uppercase();
    let valid = (2..=12).contains(&code.len()) && code.chars().all(|c| c.is_ascii_uppercase() || c.is_ascii_digit());
    if valid { Ok(code) } else { Err(invalid(CITY_FIELD_INVALID, "code")) }
}

pub fn country_code(value: &str) -> Result<String> {
    let code = value.trim().to_ascii_uppercase();
    if code.len() == 2 && code.chars().all(|c| c.is_ascii_uppercase()) {
        Ok(code)
    } else {
        Err(invalid(CITY_FIELD_INVALID, "countryCode"))
    }
}

pub fn language(value: &str) -> Result<String> {
    let code = value.trim().to_ascii_lowercase();
    if code.len() == 2 && code.chars().all(|c| c.is_ascii_lowercase()) {
        Ok(code)
    } else {
        Err(invalid(CITY_FIELD_INVALID, "defaultLanguage"))
    }
}

pub fn timezone(value: &str) -> Result<String> {
    let zone = value.trim().to_string();
    if offset_for_timezone(&zone).is_some() {
        Ok(zone)
    } else {
        Err(Error::bad_request(CITY_TIMEZONE_UNSUPPORTED).with_params(json!({ "allowed": SUPPORTED_TIMEZONES })))
    }
}

pub fn name(code: ErrorCode, field: &str, value: &str) -> Result<String> {
    let text = value.trim();
    if text.is_empty() || text.chars().count() > MAX_NAME_CHARS {
        return Err(invalid(code, field));
    }
    Ok(text.to_string())
}

pub fn coordinates(code: ErrorCode, lat: Option<f64>, lon: Option<f64>) -> Result<Option<(f64, f64)>> {
    match (lat, lon) {
        (None, None) => Ok(None),
        (Some(lat), Some(lon)) if (-90.0..=90.0).contains(&lat) && (-180.0..=180.0).contains(&lon) => Ok(Some((lat, lon))),
        _ => Err(invalid(code, "coordinates")),
    }
}

pub fn bounds(value: Option<BoundsView>) -> Result<Option<BoundsView>> {
    let Some(bounds) = value else { return Ok(None) };
    let lats = (-90.0..=90.0).contains(&bounds.south) && (-90.0..=90.0).contains(&bounds.north);
    let lons = (-180.0..=180.0).contains(&bounds.west) && (-180.0..=180.0).contains(&bounds.east);
    if lats && lons && bounds.south < bounds.north && bounds.west < bounds.east {
        Ok(Some(bounds))
    } else {
        Err(invalid(CITY_FIELD_INVALID, "bounds"))
    }
}

pub fn level(value: &str) -> Result<&'static str> {
    let upper = value.trim().to_ascii_uppercase();
    LEVELS
        .into_iter()
        .find(|level| *level == upper)
        .ok_or_else(|| invalid(REGION_LEVEL_INVALID, "level"))
}

pub fn optional_level(value: Option<&str>) -> Result<Option<&'static str>> {
    value.map(level).transpose()
}

pub fn slug(value: &str) -> Result<String> {
    let slug = value.trim().to_ascii_lowercase();
    let well_formed = !slug.is_empty()
        && slug.len() <= MAX_SLUG_CHARS
        && !slug.starts_with('-')
        && !slug.ends_with('-')
        && !slug.contains("--")
        && slug.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-');
    if well_formed { Ok(slug) } else { Err(invalid(REGION_FIELD_INVALID, "slug")) }
}

pub fn aliases(values: Option<Vec<String>>) -> Result<Vec<String>> {
    let mut cleaned: Vec<String> = Vec::new();
    for value in values.unwrap_or_default() {
        let alias = value.trim().to_string();
        if alias.is_empty() {
            continue;
        }
        if alias.chars().count() > MAX_ALIAS_CHARS {
            return Err(invalid(REGION_FIELD_INVALID, "aliases"));
        }
        if !cleaned.iter().any(|existing| existing.eq_ignore_ascii_case(&alias)) {
            cleaned.push(alias);
        }
    }
    if cleaned.len() > MAX_ALIASES {
        return Err(invalid(REGION_FIELD_INVALID, "aliases"));
    }
    Ok(cleaned)
}

pub fn hierarchy(level: &str, parent_level: Option<&str>) -> Result<()> {
    let allowed = match (level, parent_level) {
        (LEVEL_CITY, None) => true,
        (LEVEL_COMMUNE, Some(LEVEL_CITY)) => true,
        (LEVEL_NEIGHBORHOOD, Some(LEVEL_COMMUNE)) | (LEVEL_NEIGHBORHOOD, Some(LEVEL_CITY)) => true,
        _ => false,
    };
    if allowed { Ok(()) } else { Err(invalid(REGION_PARENT_INVALID, "parentId")) }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn city_codes_are_uppercased_and_checked() {
        assert_eq!(city_code(" luba ").unwrap(), "LUBA");
        assert!(city_code("L").is_err());
        assert!(city_code("LU-BA").is_err());
    }

    #[test]
    fn timezones_must_have_an_offset() {
        assert!(timezone("Africa/Kinshasa").is_ok());
        assert!(timezone("Europe/Paris").is_err());
    }

    #[test]
    fn coordinates_come_as_a_pair_in_range() {
        assert_eq!(coordinates(CITY_FIELD_INVALID, None, None).unwrap(), None);
        assert!(coordinates(CITY_FIELD_INVALID, Some(-1.6), None).is_err());
        assert!(coordinates(CITY_FIELD_INVALID, Some(95.0), Some(10.0)).is_err());
        assert_eq!(coordinates(CITY_FIELD_INVALID, Some(-1.6), Some(29.2)).unwrap(), Some((-1.6, 29.2)));
    }

    #[test]
    fn bounds_must_be_ordered() {
        let good = BoundsView { south: -1.7, west: 29.1, north: -1.5, east: 29.3 };
        let flipped = BoundsView { south: -1.5, west: 29.1, north: -1.7, east: 29.3 };
        assert!(bounds(Some(good)).unwrap().is_some());
        assert!(bounds(Some(flipped)).is_err());
        assert!(bounds(None).unwrap().is_none());
    }

    #[test]
    fn slugs_are_lowercase_words_with_single_hyphens() {
        assert_eq!(slug(" Ma-Campagne ").unwrap(), "ma-campagne");
        assert!(slug("ma campagne").is_err());
        assert!(slug("-x").is_err());
        assert!(slug("a--b").is_err());
        assert!(slug("").is_err());
    }

    #[test]
    fn levels_parse_in_any_case() {
        assert_eq!(level("commune").unwrap(), LEVEL_COMMUNE);
        assert!(level("STREET").is_err());
    }

    #[test]
    fn hierarchy_follows_city_commune_neighborhood() {
        assert!(hierarchy(LEVEL_CITY, None).is_ok());
        assert!(hierarchy(LEVEL_COMMUNE, Some(LEVEL_CITY)).is_ok());
        assert!(hierarchy(LEVEL_NEIGHBORHOOD, Some(LEVEL_COMMUNE)).is_ok());
        assert!(hierarchy(LEVEL_NEIGHBORHOOD, Some(LEVEL_CITY)).is_ok());
        assert!(hierarchy(LEVEL_COMMUNE, None).is_err());
        assert!(hierarchy(LEVEL_CITY, Some(LEVEL_CITY)).is_err());
        assert!(hierarchy(LEVEL_COMMUNE, Some(LEVEL_NEIGHBORHOOD)).is_err());
    }

    #[test]
    fn aliases_are_trimmed_and_deduplicated() {
        let cleaned = aliases(Some(vec![" Le Volcan ".into(), "le volcan".into(), "".into()])).unwrap();
        assert_eq!(cleaned, vec!["Le Volcan".to_string()]);
    }
}
