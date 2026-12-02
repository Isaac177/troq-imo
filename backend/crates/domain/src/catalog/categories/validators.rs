use std::collections::HashSet;

use kernel::error::{Error, Result};
use serde_json::json;

use super::types::{CategoryTranslationInput, RuleFields};
use crate::catalog::locale::{is_locale, BASE_LOCALE};
use crate::catalog::messages::CATEGORY_INVALID_FIELD;
use crate::catalog::schema::CategoryRules;
use crate::catalog::vocab::{
    all_in, contains, CONTACT_MODES, LISTING_TYPES, MODERATION_LEVELS, PRICE_MODELS, PRICE_PERIODS, SELLER_TYPES,
    TRAVEL_ROOT, VERTICAL_MODULES,
};

pub const SLUG_MAX: usize = 60;
pub const ICON_MAX: usize = 40;
pub const DEFAULT_ICON: &str = "Tag";

pub fn invalid(field: &str) -> Error {
    Error::bad_request(CATEGORY_INVALID_FIELD).with_params(json!({ "field": field }))
}

pub fn slug(value: &str) -> Result<String> {
    let value = value.trim();
    let valid = !value.is_empty()
        && value.len() <= SLUG_MAX
        && value.split('-').all(|part| !part.is_empty() && part.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit()));
    if valid {
        Ok(value.to_string())
    } else {
        Err(invalid("slug"))
    }
}

pub fn icon(value: Option<&str>) -> Result<String> {
    let Some(value) = value.map(str::trim) else { return Ok(DEFAULT_ICON.to_string()) };
    if !value.is_empty() && value.len() <= ICON_MAX && value.chars().all(|c| c.is_ascii_alphanumeric()) {
        Ok(value.to_string())
    } else {
        Err(invalid("icon"))
    }
}

pub fn position(value: i32) -> Result<i32> {
    if (0..=100_000).contains(&value) {
        Ok(value)
    } else {
        Err(invalid("position"))
    }
}

pub fn create_status(value: Option<&str>) -> Result<String> {
    match value {
        None | Some("ACTIVE") => Ok("ACTIVE".to_string()),
        Some("HIDDEN") => Ok("HIDDEN".to_string()),
        Some(_) => Err(invalid("status")),
    }
}

pub fn update_status(value: &str) -> Result<()> {
    if matches!(value, "ACTIVE" | "HIDDEN") {
        Ok(())
    } else {
        Err(invalid("status"))
    }
}

fn within(value: Option<&String>, limit: usize, field: &str) -> Result<()> {
    if value.is_some_and(|text| text.chars().count() > limit) {
        Err(invalid(field))
    } else {
        Ok(())
    }
}

pub fn translations(items: &[CategoryTranslationInput], require_base: bool) -> Result<()> {
    let mut seen = HashSet::new();
    for item in items {
        let name_length = item.name.trim().chars().count();
        if !is_locale(&item.locale) || !seen.insert(item.locale.as_str()) {
            return Err(invalid("locale"));
        }
        if !(1..=120).contains(&name_length) {
            return Err(invalid("name"));
        }
        within(item.short_name.as_ref(), 60, "shortName")?;
        within(item.description.as_ref(), 600, "description")?;
        within(item.seo_title.as_ref(), 120, "seoTitle")?;
        within(item.seo_description.as_ref(), 300, "seoDescription")?;
    }
    if require_base && !seen.contains(BASE_LOCALE) {
        return Err(invalid("translations"));
    }
    Ok(())
}

fn list(value: &Option<Vec<String>>, vocabulary: &[&str], field: &str, allow_empty: bool) -> Result<()> {
    let Some(items) = value else { return Ok(()) };
    let distinct: HashSet<&String> = items.iter().collect();
    if (items.is_empty() && !allow_empty) || distinct.len() != items.len() || !all_in(vocabulary, items) {
        return Err(invalid(field));
    }
    Ok(())
}

fn ranged(value: Option<i32>, low: i32, high: i32, field: &str) -> Result<()> {
    if value.is_some_and(|number| number < low || number > high) {
        Err(invalid(field))
    } else {
        Ok(())
    }
}

fn member(value: &Option<String>, vocabulary: &[&str], field: &str) -> Result<()> {
    if value.as_deref().is_some_and(|text| !contains(vocabulary, text)) {
        Err(invalid(field))
    } else {
        Ok(())
    }
}

pub fn rule_fields(fields: &RuleFields) -> Result<()> {
    list(&fields.listing_types, LISTING_TYPES, "listingTypes", false)?;
    list(&fields.price_models, PRICE_MODELS, "priceModels", false)?;
    list(&fields.price_periods, PRICE_PERIODS, "pricePeriods", false)?;
    list(&fields.seller_types, SELLER_TYPES, "sellerTypes", false)?;
    list(&fields.vertical_modules, VERTICAL_MODULES, "verticalModules", true)?;
    ranged(fields.expiry_days, 1, 365, "expiryDays")?;
    ranged(fields.photos_min, 0, 100, "photosMin")?;
    ranged(fields.photos_max, 0, 100, "photosMax")?;
    member(&fields.moderation_level, MODERATION_LEVELS, "moderationLevel")?;
    member(&fields.contact_mode, CONTACT_MODES, "contactMode")
}

pub fn root_fields_complete(fields: &RuleFields) -> Result<()> {
    let checks = [
        (fields.listing_types.is_some(), "listingTypes"),
        (fields.price_models.is_some(), "priceModels"),
        (fields.price_periods.is_some(), "pricePeriods"),
        (fields.expiry_days.is_some(), "expiryDays"),
        (fields.photos_min.is_some(), "photosMin"),
        (fields.photos_max.is_some(), "photosMax"),
        (fields.moderation_level.is_some(), "moderationLevel"),
        (fields.contact_mode.is_some(), "contactMode"),
        (fields.seller_types.is_some(), "sellerTypes"),
        (fields.allows_wanted.is_some(), "allowsWanted"),
        (fields.vertical_modules.is_some(), "verticalModules"),
    ];
    match checks.iter().find(|(present, _)| !present) {
        Some((_, field)) => Err(invalid(field)),
        None => Ok(()),
    }
}

pub fn effective(rules: &CategoryRules, root_slug: &str) -> Result<()> {
    if rules.photos_min > rules.photos_max {
        return Err(invalid("photosMin"));
    }
    let wanted = rules.listing_types.iter().any(|item| item == "WANTED");
    if wanted != rules.allows_wanted {
        return Err(invalid("allowsWanted"));
    }
    let short_stay = rules.listing_types.iter().any(|item| item == "RENT_SHORT");
    if short_stay && root_slug != TRAVEL_ROOT {
        return Err(invalid("listingTypes"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn translation(locale: &str, name: &str) -> CategoryTranslationInput {
        CategoryTranslationInput {
            locale: locale.into(),
            name: name.into(),
            short_name: None,
            description: None,
            seo_title: None,
            seo_description: None,
        }
    }

    fn rules(listing: &[&str], wanted: bool) -> CategoryRules {
        CategoryRules {
            listing_types: listing.iter().map(|item| item.to_string()).collect(),
            price_models: vec!["FIXED".into()],
            price_periods: vec!["ONE_TIME".into()],
            expiry_days: 30,
            photos_min: 1,
            photos_max: 5,
            moderation_level: "STANDARD".into(),
            contact_mode: "REVEAL".into(),
            seller_types: vec!["INDIVIDUAL".into()],
            allows_wanted: wanted,
            vertical_modules: vec![],
        }
    }

    #[test]
    fn slugs_are_lowercase_words_joined_by_single_dashes() {
        assert_eq!(slug(" real-estate ").unwrap(), "real-estate");
        for bad in ["", "Real", "a--b", "-a", "a-", "a_b", "a/b"] {
            assert!(slug(bad).is_err(), "{bad}");
        }
        assert!(slug(&"a".repeat(61)).is_err());
    }

    #[test]
    fn icons_default_and_stay_alphanumeric() {
        assert_eq!(icon(None).unwrap(), "Tag");
        assert_eq!(icon(Some("Building2")).unwrap(), "Building2");
        assert!(icon(Some("bad icon")).is_err());
        assert!(icon(Some("")).is_err());
    }

    #[test]
    fn statuses_for_create_and_update_exclude_retired() {
        assert_eq!(create_status(None).unwrap(), "ACTIVE");
        assert!(create_status(Some("RETIRED")).is_err());
        assert!(update_status("HIDDEN").is_ok());
        assert!(update_status("RETIRED").is_err());
    }

    #[test]
    fn translations_need_english_when_required_and_unique_locales() {
        assert!(translations(&[translation("en", "Cars"), translation("fr", "Voitures")], true).is_ok());
        assert!(translations(&[translation("fr", "Voitures")], true).is_err());
        assert!(translations(&[translation("fr", "Voitures")], false).is_ok());
        assert!(translations(&[translation("en", "A"), translation("en", "B")], true).is_err());
        assert!(translations(&[translation("en", "  ")], true).is_err());
        assert!(translations(&[translation("EN", "A")], true).is_err());
    }

    #[test]
    fn rule_fields_are_checked_against_the_closed_vocabularies() {
        let ok = RuleFields { listing_types: Some(vec!["SELL".into()]), expiry_days: Some(30), ..RuleFields::default() };
        assert!(rule_fields(&ok).is_ok());
        let bad_list = RuleFields { listing_types: Some(vec!["BUY".into()]), ..RuleFields::default() };
        assert!(rule_fields(&bad_list).is_err());
        let empty = RuleFields { price_models: Some(vec![]), ..RuleFields::default() };
        assert!(rule_fields(&empty).is_err());
        let repeated = RuleFields { seller_types: Some(vec!["BUSINESS".into(), "BUSINESS".into()]), ..RuleFields::default() };
        assert!(rule_fields(&repeated).is_err());
        let days = RuleFields { expiry_days: Some(400), ..RuleFields::default() };
        assert!(rule_fields(&days).is_err());
        let modules = RuleFields { vertical_modules: Some(vec![]), ..RuleFields::default() };
        assert!(rule_fields(&modules).is_ok());
    }

    #[test]
    fn a_root_must_carry_every_rule() {
        assert!(root_fields_complete(&RuleFields::default()).is_err());
        let full = RuleFields {
            listing_types: Some(vec!["SELL".into()]),
            price_models: Some(vec!["FIXED".into()]),
            price_periods: Some(vec!["ONE_TIME".into()]),
            expiry_days: Some(30),
            photos_min: Some(0),
            photos_max: Some(5),
            moderation_level: Some("LIGHT".into()),
            contact_mode: Some("REVEAL".into()),
            seller_types: Some(vec!["INDIVIDUAL".into()]),
            allows_wanted: Some(false),
            vertical_modules: Some(vec![]),
        };
        assert!(root_fields_complete(&full).is_ok());
    }

    #[test]
    fn effective_rules_keep_wanted_photos_and_short_stays_consistent() {
        assert!(effective(&rules(&["SELL", "WANTED"], true), "parts").is_ok());
        assert!(effective(&rules(&["SELL"], true), "parts").is_err());
        assert!(effective(&rules(&["SELL", "WANTED"], false), "parts").is_err());
        assert!(effective(&rules(&["RENT_SHORT"], false), "travel-stays").is_ok());
        assert!(effective(&rules(&["RENT_SHORT"], false), "real-estate").is_err());
        let mut inverted = rules(&["SELL"], false);
        inverted.photos_min = 9;
        assert!(effective(&inverted, "parts").is_err());
    }
}
