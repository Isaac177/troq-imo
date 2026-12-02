use kernel::error::{Error, Result};
use serde_json::{json, Map, Value};
use sqlx::PgPool;

use super::messages::{OFFER_CATEGORY_REQUIRED, OFFER_INVALID_FIELD};
use super::offer_inputs::{CreateOfferInput, PriceInput, TranslationInput, UpdateOfferInput};
use super::owner_view::{OfferOwnerView, TranslationView};

const ATTRIBUTE_KEYS: [(&str, &str); 6] = [
    ("areaSqm", "area_m2"),
    ("plotAreaSqm", "plot_area_m2"),
    ("bedrooms", "bedrooms"),
    ("bathrooms", "bathrooms"),
    ("rooms", "rooms"),
    ("documentType", "document_type"),
];

fn invalid(field: &str) -> Error {
    Error::bad_request(OFFER_INVALID_FIELD).with_params(json!({ "field": field, "reason": "invalid" }))
}

pub fn listing_type_for(offer_kind: &str) -> Option<&'static str> {
    match offer_kind {
        "sale" => Some("SELL"),
        "rent_long" => Some("RENT_LONG"),
        "rent_nightly" => Some("RENT_SHORT"),
        _ => None,
    }
}

fn text_of<'a>(body: &'a Value, key: &str) -> Option<&'a str> {
    body.get(key).and_then(Value::as_str).map(str::trim)
}

fn attributes_of(body: &Value) -> Map<String, Value> {
    let mut map = Map::new();
    for (legacy, key) in ATTRIBUTE_KEYS {
        match body.get(legacy) {
            Some(value) if !value.is_null() => {
                map.insert(key.to_string(), value.clone());
            }
            _ => {}
        }
    }
    map
}

fn price_of(body: &Value, current_model: Option<&str>) -> Result<Option<PriceInput>> {
    let on_request = body.get("priceOnRequest").and_then(Value::as_bool);
    let amount = match body.get("price") {
        None | Some(Value::Null) => None,
        Some(Value::String(text)) => Some(text.trim().to_string()).filter(|text| !text.is_empty()),
        Some(Value::Number(number)) => Some(number.to_string()),
        Some(_) => return Err(invalid("price")),
    };
    if on_request == Some(true) {
        return Ok(Some(PriceInput { model: "ON_REQUEST".to_string(), ..PriceInput::default() }));
    }
    let Some(amount) = amount else { return Ok(None) };
    let model = current_model.filter(|model| matches!(*model, "FIXED" | "NEGOTIABLE" | "FROM")).unwrap_or("FIXED");
    Ok(Some(PriceInput { model: model.to_string(), cdf: Some(amount), ..PriceInput::default() }))
}

fn translation_entries(body: &Value, current: &[TranslationView]) -> Vec<TranslationInput> {
    let mut entries = Vec::new();
    for (locale, title_key, description_key) in [("en", "titleEn", "descriptionEn"), ("fr", "titleFr", "descriptionFr")] {
        let title = text_of(body, title_key);
        let description = text_of(body, description_key);
        if title.is_none() && description.is_none() {
            continue;
        }
        let existing = current.iter().find(|item| item.locale == locale);
        let title = title.map(str::to_string).or_else(|| existing.map(|item| item.title.clone())).unwrap_or_default();
        let description = description
            .map(str::to_string)
            .or_else(|| existing.map(|item| item.description.clone()))
            .unwrap_or_default();
        entries.push(TranslationInput { locale: locale.to_string(), title, description });
    }
    entries
}

pub async fn legacy_create(pool: &PgPool, body: Value) -> Result<CreateOfferInput> {
    let offer_kind = text_of(&body, "offerKind").unwrap_or_default();
    let listing_type = listing_type_for(offer_kind).ok_or_else(|| invalid("offerKind"))?;
    let property_id = text_of(&body, "propertyId").filter(|id| !id.is_empty()).map(str::to_string);
    let mut property_type = text_of(&body, "propertyType").filter(|code| !code.is_empty()).map(str::to_string);
    if property_type.is_none() {
        if let Some(id) = property_id.as_deref() {
            property_type = sqlx::query_scalar::<_, Option<String>>("SELECT property_type FROM stay_properties WHERE id = $1")
                .bind(id)
                .fetch_optional(pool)
                .await?
                .flatten();
        }
    }
    let category_id: Option<String> = sqlx::query_scalar("SELECT listing_category_for_legacy($1, $2)")
        .bind(property_type.as_deref())
        .bind(offer_kind)
        .fetch_one(pool)
        .await?;
    let category_id = category_id.ok_or_else(|| Error::bad_request(OFFER_CATEGORY_REQUIRED))?;
    let entries = translation_entries(&body, &[]);
    let source = if entries.iter().any(|entry| entry.locale == "en" && !entry.title.is_empty()) { "en" } else { "fr" };
    let primary = entries.iter().find(|entry| entry.locale == source).cloned();
    let others: Vec<TranslationInput> = entries.into_iter().filter(|entry| entry.locale != source && !entry.title.is_empty()).collect();
    Ok(CreateOfferInput {
        category_id,
        listing_type: listing_type.to_string(),
        source_locale: source.to_string(),
        title: primary.as_ref().map(|entry| entry.title.clone()).unwrap_or_default(),
        description: primary.map(|entry| entry.description).unwrap_or_default(),
        price: price_of(&body, None)?.unwrap_or_default(),
        region_id: None,
        location: None,
        location_precision: None,
        attributes: attributes_of(&body),
        property_id,
        translations: others,
    })
}

pub fn legacy_update(body: Value, current: &OfferOwnerView) -> Result<UpdateOfferInput> {
    let expected_version = body
        .get("expectedVersion")
        .and_then(Value::as_i64)
        .and_then(|value| i32::try_from(value).ok())
        .ok_or_else(|| invalid("expectedVersion"))?;
    let mut attributes = attributes_of(&body);
    if let Some(list) = body.get("clearFields").and_then(Value::as_array) {
        for field in list.iter().filter_map(Value::as_str) {
            let key = ATTRIBUTE_KEYS.iter().find(|(legacy, _)| *legacy == field).map(|(_, key)| *key).ok_or_else(|| invalid(field))?;
            attributes.insert(key.to_string(), Value::Null);
        }
    }
    let entries = translation_entries(&body, &current.translations);
    Ok(UpdateOfferInput {
        expected_version,
        price: price_of(&body, current.price.model.as_deref())?,
        attributes: (!attributes.is_empty()).then_some(attributes),
        translations: (!entries.is_empty()).then_some(entries),
        ..UpdateOfferInput::default()
    })
}

fn locale_text(view: &OfferOwnerView, locale: &str) -> (String, String) {
    view.translations
        .iter()
        .find(|item| item.locale == locale)
        .or_else(|| view.translations.iter().find(|item| Some(item.locale.as_str()) == view.source_locale.as_deref()))
        .map(|item| (item.title.clone(), item.description.clone()))
        .unwrap_or_default()
}

pub fn legacy_view(view: &OfferOwnerView) -> Value {
    let (title_en, description_en) = locale_text(view, "en");
    let (title_fr, description_fr) = locale_text(view, "fr");
    let mut out = json!({
        "id": view.id,
        "propertyId": view.property_id,
        "offerKind": view.listing_type,
        "status": view.status,
        "titleEn": title_en,
        "titleFr": title_fr,
        "descriptionEn": description_en,
        "descriptionFr": description_fr,
        "price": view.price.cdf,
        "pricePeriod": view.price.period,
        "version": view.version,
    });
    for (legacy, key) in ATTRIBUTE_KEYS {
        if let Some(value) = view.attributes.get(key) {
            out[legacy] = value.clone();
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn offer_kinds_map_to_listing_types() {
        assert_eq!(listing_type_for("sale"), Some("SELL"));
        assert_eq!(listing_type_for("rent_long"), Some("RENT_LONG"));
        assert_eq!(listing_type_for("rent_nightly"), Some("RENT_SHORT"));
        assert_eq!(listing_type_for("x"), None);
    }

    #[test]
    fn facts_become_attributes() {
        let map = attributes_of(&json!({ "areaSqm": 120.5, "bedrooms": 3, "documentType": null, "rooms": 5 }));
        assert_eq!(map.get("area_m2"), Some(&json!(120.5)));
        assert_eq!(map.get("bedrooms"), Some(&json!(3)));
        assert_eq!(map.get("rooms"), Some(&json!(5)));
        assert!(!map.contains_key("document_type"));
    }

    #[test]
    fn price_on_request_wins_over_an_amount() {
        let price = price_of(&json!({ "price": "9000", "priceOnRequest": true }), None).unwrap().unwrap();
        assert_eq!(price.model, "ON_REQUEST");
        assert!(price.cdf.is_none());
        let fixed = price_of(&json!({ "price": "9000" }), Some("NEGOTIABLE")).unwrap().unwrap();
        assert_eq!(fixed.model, "NEGOTIABLE");
        assert_eq!(fixed.cdf.as_deref(), Some("9000"));
        assert!(price_of(&json!({}), None).unwrap().is_none());
        assert!(price_of(&json!({ "price": true }), None).is_err());
    }

    #[test]
    fn partial_text_keeps_the_other_half() {
        let current = vec![TranslationView {
            locale: "en".to_string(),
            title: "House".to_string(),
            description: "Nice".to_string(),
            origin: "SELLER".to_string(),
        }];
        let entries = translation_entries(&json!({ "descriptionEn": "Bigger" }), &current);
        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0].title, "House");
        assert_eq!(entries[0].description, "Bigger");
        assert!(translation_entries(&json!({ "areaSqm": 1 }), &current).is_empty());
    }
}
