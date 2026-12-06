use super::listing_content::*;
use super::offer_inputs::*;
use serde_json::json;

fn base() -> ListingContent {
    let mut content = ListingContent { source_locale: Some("fr".into()), ..ListingContent::default() };
    content.set_text("fr", Some("Maison"), Some("Belle maison")).unwrap();
    content
}

fn patch() -> UpdateOfferInput {
    UpdateOfferInput { expected_version: 1, ..UpdateOfferInput::default() }
}

#[test]
fn locales_are_limited_to_the_supported_list() {
    assert_eq!(locale(" FR ").unwrap(), "fr");
    assert_eq!(locale("sw").unwrap_err().code().as_str(), "SOURCE_LOCALE_UNSUPPORTED");
}

#[test]
fn attribute_patch_merges_and_null_removes() {
    let mut content = base();
    content.attributes.insert("bedrooms".into(), json!(2));
    content.attributes.insert("rooms".into(), json!(4));
    let mut input = patch();
    input.attributes = Some(serde_json::from_value(json!({ "bedrooms": 3, "rooms": null, "floor": 1 })).unwrap());
    let next = content.apply(&input).unwrap();
    assert_eq!(next.attributes.get("bedrooms"), Some(&json!(3)));
    assert!(next.attributes.get("rooms").is_none());
    assert_eq!(next.attributes.get("floor"), Some(&json!(1)));
}

#[test]
fn title_patch_targets_the_source_locale() {
    let mut input = patch();
    input.title = Some(" Villa ".into());
    let next = base().apply(&input).unwrap();
    assert_eq!(next.source_text(), ("Villa", "Belle maison"));
}

#[test]
fn extra_translations_need_a_title_and_a_supported_locale() {
    let mut input = patch();
    input.translations = Some(vec![TranslationInput { locale: "en".into(), title: "House".into(), description: "Nice".into() }]);
    let next = base().apply(&input).unwrap();
    assert_eq!(next.translations.len(), 2);
    input.translations = Some(vec![TranslationInput { locale: "en".into(), title: " ".into(), description: String::new() }]);
    assert!(base().apply(&input).is_err());
}

#[test]
fn mirror_falls_back_to_the_source_text() {
    let mirror = base().mirror();
    assert_eq!(mirror, ["Maison", "Maison", "Belle maison", "Belle maison"]);
    let mut input = patch();
    input.translations = Some(vec![TranslationInput { locale: "en".into(), title: "House".into(), description: "Nice".into() }]);
    let next = base().apply(&input).unwrap();
    assert_eq!(next.mirror(), ["House", "Maison", "Nice", "Belle maison"]);
}

#[test]
fn price_input_is_parsed_in_minor_units_and_unit_needs_per_unit() {
    let input = PriceInput { model: "RANGE".into(), cdf: Some("10".into()), max_cdf: Some("20".into()), usd: None, max_usd: None, period: None, unit: None };
    let values = price_values(&input).unwrap();
    assert_eq!((values.cdf, values.max_cdf), (Some(1000), Some(2000)));
    let bad = PriceInput { model: "FIXED".into(), cdf: Some("1".into()), max_cdf: None, usd: None, max_usd: None, period: Some("MONTH".into()), unit: Some("kg".into()) };
    assert!(price_values(&bad).is_err());
    let unknown = PriceInput { model: "CHEAP".into(), ..PriceInput::default() };
    assert!(price_values(&unknown).is_err());
}

#[test]
fn default_period_follows_the_listing_type_when_allowed() {
    let allowed = vec!["ONE_TIME".to_string(), "MONTH".to_string()];
    assert_eq!(default_period(Some("RENT_LONG"), &allowed).as_deref(), Some("MONTH"));
    assert_eq!(default_period(Some("SELL"), &allowed).as_deref(), Some("ONE_TIME"));
    let night = vec!["NIGHT".to_string()];
    assert_eq!(default_period(Some("SELL"), &night).as_deref(), Some("NIGHT"));
}

#[test]
fn listing_types_map_to_the_legacy_exclusivity_kinds() {
    assert_eq!(exclusivity_kind(Some("SELL")), Some("sale"));
    assert_eq!(exclusivity_kind(Some("RENT_LONG")), Some("rent_long"));
    assert_eq!(exclusivity_kind(Some("RENT_SHORT")), Some("rent_nightly"));
    assert_eq!(exclusivity_kind(Some("WANTED")), None);
}

#[test]
fn locations_are_range_checked() {
    let mut input = patch();
    input.location = Some(LocationInput { lat: 95.0, lon: 0.0 });
    assert!(base().apply(&input).is_err());
    input.location = Some(LocationInput { lat: -1.67, lon: 29.23 });
    assert_eq!(base().apply(&input).unwrap().location, Some((-1.67, 29.23)));
}

#[test]
fn visibility_flags_follow_the_patch_and_stay_when_absent() {
    let mut content = base();
    let mut input = patch();
    input.hide_phone = Some(true);
    content = content.apply(&input).unwrap();
    assert!(content.hide_phone);
    assert!(!content.hide_address);
    let mut input = patch();
    input.hide_address = Some(true);
    let next = content.apply(&input).unwrap();
    assert!(next.hide_phone && next.hide_address);
    let mut input = patch();
    input.hide_phone = Some(false);
    assert!(!next.apply(&input).unwrap().hide_phone);
}
