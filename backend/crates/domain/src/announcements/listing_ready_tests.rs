use std::collections::HashMap;

use serde_json::json;

use super::listing_content::{ListingContent, PriceValues, Translation};
use super::listing_ready::{check_content, missing_keys, CheckContext};
use crate::catalog::schema::{CategoryInfo, CategoryRules, EffectiveSchema, OptionIndex};

fn schema() -> EffectiveSchema {
    EffectiveSchema {
        category: CategoryInfo {
            id: "cat-x".into(),
            slug: "x".into(),
            path: "x".into(),
            level: 1,
            icon: "Tag".into(),
            names: HashMap::new(),
            breadcrumb: Vec::new(),
            ancestor_ids: vec!["cat-x".into()],
            is_leaf: true,
            active: true,
            cities: vec!["GOMA".into()],
        },
        rules: CategoryRules {
            listing_types: vec!["SELL".into(), "RENT_LONG".into()],
            price_models: vec!["FIXED".into(), "ON_REQUEST".into()],
            price_periods: vec!["ONE_TIME".into(), "MONTH".into()],
            expiry_days: 30,
            photos_min: 2,
            photos_max: 5,
            moderation_level: "STANDARD".into(),
            contact_mode: "REVEAL".into(),
            seller_types: vec!["INDIVIDUAL".into()],
            allows_wanted: false,
            vertical_modules: Vec::new(),
        },
        groups: Vec::new(),
        attributes: Vec::new(),
        option_sets: HashMap::new(),
        option_index: OptionIndex::default(),
        revision: 1,
    }
}

fn content() -> ListingContent {
    let mut content = ListingContent {
        category_id: Some("cat-x".into()),
        listing_type: Some("RENT_LONG".into()),
        source_locale: Some("fr".into()),
        price: PriceValues { model: Some("FIXED".into()), cdf: Some(5000), ..PriceValues::default() },
        ..ListingContent::default()
    };
    content.translations.insert(
        "fr".into(),
        Translation { title: "Maison".into(), description: "Belle".into(), origin: "SELLER".into() },
    );
    content
}

fn ctx(publishing: bool, photos: i32) -> CheckContext<'static> {
    CheckContext { seller_type: "INDIVIDUAL", photo_count: photos, publishing }
}

fn code<T>(result: kernel::error::Result<T>) -> &'static str {
    result.err().unwrap().code().as_str()
}

#[test]
fn a_complete_listing_passes_and_gets_the_default_period() {
    let checked = check_content(content(), &schema(), ctx(true, 3)).unwrap();
    assert_eq!(checked.price.period.as_deref(), Some("MONTH"));
}

#[test]
fn drafts_skip_the_photo_minimum_and_text_requirements() {
    let mut draft = content();
    draft.translations.clear();
    assert!(check_content(draft, &schema(), ctx(false, 0)).is_ok());
}

#[test]
fn publishing_needs_photos_title_and_description() {
    assert_eq!(code(check_content(content(), &schema(), ctx(true, 1))), "CATEGORY_PHOTOS_OUT_OF_RANGE");
    let mut empty = content();
    empty.translations.clear();
    assert_eq!(code(check_content(empty, &schema(), ctx(true, 3))), "OFFER_TITLE_REQUIRED");
    let mut no_description = content();
    no_description.translations.get_mut("fr").unwrap().description.clear();
    assert_eq!(code(check_content(no_description, &schema(), ctx(true, 3))), "OFFER_DESCRIPTION_REQUIRED");
}

#[test]
fn closed_lists_and_price_shape_are_enforced() {
    let mut wanted = content();
    wanted.listing_type = Some("WANTED".into());
    assert_eq!(code(check_content(wanted, &schema(), ctx(false, 0))), "CATEGORY_LISTING_TYPE_NOT_ALLOWED");
    let mut free = content();
    free.price.model = Some("FREE".into());
    assert_eq!(code(check_content(free, &schema(), ctx(false, 0))), "CATEGORY_PRICE_MODEL_NOT_ALLOWED");
    let mut missing = content();
    missing.price.cdf = None;
    assert_eq!(code(check_content(missing, &schema(), ctx(false, 0))), "PRICE_REQUIRED");
}

#[test]
fn unknown_attributes_and_seller_type_are_rejected() {
    let mut extra = content();
    extra.attributes.insert("bogus".into(), json!(1));
    assert_eq!(code(check_content(extra, &schema(), ctx(false, 0))), "ATTRIBUTE_UNKNOWN");
    let business = CheckContext { seller_type: "BUSINESS", photo_count: 0, publishing: false };
    assert_eq!(code(check_content(content(), &schema(), business)), "CATEGORY_SELLER_TYPE_NOT_ALLOWED");
}

#[test]
fn missing_keys_reads_required_violations() {
    let error = kernel::error::Error::bad_request(crate::catalog::messages::ATTRIBUTE_REQUIRED).with_params(json!({
        "key": "area_m2",
        "violations": [{ "code": "ATTRIBUTE_REQUIRED", "key": "area_m2" }, { "code": "ATTRIBUTE_UNKNOWN", "key": "x" }]
    }));
    assert_eq!(missing_keys(&error), vec!["area_m2".to_string()]);
}
