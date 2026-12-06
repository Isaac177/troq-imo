use std::collections::BTreeMap;

use kernel::error::{Error, Result};
use kernel::Money;
use serde_json::{json, Map, Value};

use super::messages::{OFFER_INVALID_FIELD, OFFER_INVALID_PRICE, SOURCE_LOCALE_UNSUPPORTED};
use super::offer_inputs::{CreateOfferInput, LocationInput, PriceInput, TranslationInput, UpdateOfferInput};
use crate::catalog::vocab::{contains, LISTING_TYPES, PRICE_MODELS, PRICE_PERIODS};

pub const SUPPORTED_LOCALES: [&str; 2] = ["en", "fr"];
pub const TITLE_LIMIT: usize = 160;
pub const DESCRIPTION_LIMIT: usize = 5000;
pub const LOCATION_PRECISIONS: [&str; 3] = ["EXACT", "APPROXIMATE", "HIDDEN"];

#[derive(Debug, Clone, PartialEq)]
pub struct Translation {
    pub title: String,
    pub description: String,
    pub origin: String,
}

#[derive(Debug, Clone, Default, PartialEq)]
pub struct PriceValues {
    pub model: Option<String>,
    pub cdf: Option<i64>,
    pub max_cdf: Option<i64>,
    pub usd: Option<i64>,
    pub max_usd: Option<i64>,
    pub period: Option<String>,
    pub unit: Option<String>,
}

#[derive(Debug, Clone, Default, PartialEq)]
pub struct ListingContent {
    pub category_id: Option<String>,
    pub listing_type: Option<String>,
    pub source_locale: Option<String>,
    pub translations: BTreeMap<String, Translation>,
    pub price: PriceValues,
    pub region_id: Option<String>,
    pub location: Option<(f64, f64)>,
    pub location_precision: Option<String>,
    pub hide_address: bool,
    pub hide_phone: bool,
    pub attributes: Map<String, Value>,
}

pub fn field_error(field: &str, reason: &str) -> Error {
    Error::bad_request(OFFER_INVALID_FIELD).with_params(json!({ "field": field, "reason": reason }))
}

pub fn locale(value: &str) -> Result<String> {
    let code = value.trim().to_ascii_lowercase();
    if SUPPORTED_LOCALES.contains(&code.as_str()) {
        Ok(code)
    } else {
        Err(Error::bad_request(SOURCE_LOCALE_UNSUPPORTED)
            .with_params(json!({ "locale": value, "allowed": SUPPORTED_LOCALES })))
    }
}

fn text(field: &str, value: &str, limit: usize) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.chars().count() > limit {
        return Err(field_error(field, "too_long").with_params(json!({ "field": field, "max": limit })));
    }
    Ok(trimmed.to_string())
}

fn amount(field: &str, value: Option<&str>) -> Result<Option<i64>> {
    match value.map(str::trim).filter(|item| !item.is_empty()) {
        None => Ok(None),
        Some(item) => Money::parse(item)
            .map(|money| Some(money.minor()))
            .map_err(|_| Error::bad_request(OFFER_INVALID_PRICE).with_params(json!({ "field": field }))),
    }
}

pub fn price_values(input: &PriceInput) -> Result<PriceValues> {
    let model = input.model.trim().to_string();
    if !contains(PRICE_MODELS, &model) {
        return Err(field_error("price.model", "invalid"));
    }
    let period = input.period.as_deref().map(str::trim).filter(|item| !item.is_empty()).map(str::to_string);
    if period.as_deref().is_some_and(|item| !contains(PRICE_PERIODS, item)) {
        return Err(field_error("price.period", "invalid"));
    }
    let unit = input.unit.as_deref().map(str::trim).filter(|item| !item.is_empty()).map(str::to_string);
    if unit.is_some() && period.as_deref() != Some("PER_UNIT") {
        return Err(field_error("price.unit", "invalid"));
    }
    let cdf = amount("cdf", input.cdf.as_deref())?;
    let max_cdf = amount("maxCdf", input.max_cdf.as_deref())?;
    let usd = amount("usd", input.usd.as_deref())?;
    let max_usd = amount("maxUsd", input.max_usd.as_deref())?;
    if (cdf.is_some() || max_cdf.is_some()) && (usd.is_some() || max_usd.is_some()) {
        return Err(field_error("price.currency", "mixed"));
    }
    Ok(PriceValues {
        model: Some(model),
        cdf,
        max_cdf,
        usd,
        max_usd,
        period,
        unit,
    })
}

pub fn default_period(listing_type: Option<&str>, allowed: &[String]) -> Option<String> {
    let preferred = match listing_type {
        Some("RENT_LONG") => "MONTH",
        Some("RENT_SHORT") => "NIGHT",
        _ => "ONE_TIME",
    };
    if allowed.iter().any(|item| item == preferred) {
        return Some(preferred.to_string());
    }
    allowed.first().cloned()
}

pub fn exclusivity_kind(listing_type: Option<&str>) -> Option<&'static str> {
    match listing_type {
        Some("SELL") => Some("sale"),
        Some("RENT_LONG") => Some("rent_long"),
        Some("RENT_SHORT") => Some("rent_nightly"),
        _ => None,
    }
}

fn location(value: LocationInput) -> Result<(f64, f64)> {
    let valid = value.lat.is_finite() && value.lon.is_finite() && value.lat.abs() <= 90.0 && value.lon.abs() <= 180.0;
    if valid {
        Ok((value.lat, value.lon))
    } else {
        Err(field_error("location", "invalid"))
    }
}

fn precision(value: &str) -> Result<String> {
    let code = value.trim().to_string();
    if contains(&LOCATION_PRECISIONS, &code) {
        Ok(code)
    } else {
        Err(field_error("locationPrecision", "invalid"))
    }
}

fn listing_type(value: &str) -> Result<String> {
    let code = value.trim().to_string();
    if contains(LISTING_TYPES, &code) {
        Ok(code)
    } else {
        Err(field_error("listingType", "invalid"))
    }
}

impl ListingContent {
    pub fn from_create(input: &CreateOfferInput) -> Result<Self> {
        let source = locale(&input.source_locale)?;
        let mut content = Self {
            category_id: Some(input.category_id.trim().to_string()),
            listing_type: Some(listing_type(&input.listing_type)?),
            source_locale: Some(source.clone()),
            price: price_values(&input.price)?,
            region_id: input.region_id.as_deref().map(str::trim).filter(|id| !id.is_empty()).map(str::to_string),
            location: input.location.map(location).transpose()?,
            location_precision: input.location_precision.as_deref().map(precision).transpose()?,
            hide_address: input.hide_address,
            hide_phone: input.hide_phone,
            attributes: input.attributes.clone(),
            ..Self::default()
        };
        content.set_text(&source, Some(&input.title), Some(&input.description))?;
        content.merge_translations(&input.translations)?;
        Ok(content)
    }

    pub fn apply(mut self, input: &UpdateOfferInput) -> Result<Self> {
        if let Some(value) = input.category_id.as_deref() {
            self.category_id = Some(value.trim().to_string());
        }
        if let Some(value) = input.listing_type.as_deref() {
            self.listing_type = Some(listing_type(value)?);
        }
        if let Some(value) = input.source_locale.as_deref() {
            self.source_locale = Some(locale(value)?);
        }
        if input.title.is_some() || input.description.is_some() {
            let source = self.source_locale.clone().ok_or_else(|| field_error("sourceLocale", "required"))?;
            self.set_text(&source, input.title.as_deref(), input.description.as_deref())?;
        }
        if let Some(list) = input.translations.as_deref() {
            self.merge_translations(list)?;
        }
        if let Some(price) = input.price.as_ref() {
            self.price = price_values(price)?;
        }
        if let Some(value) = input.region_id.as_deref() {
            self.region_id = Some(value.trim().to_string()).filter(|id| !id.is_empty());
        }
        if let Some(value) = input.location {
            self.location = Some(location(value)?);
        }
        if let Some(value) = input.location_precision.as_deref() {
            self.location_precision = Some(precision(value)?);
        }
        if let Some(value) = input.hide_address {
            self.hide_address = value;
        }
        if let Some(value) = input.hide_phone {
            self.hide_phone = value;
        }
        if let Some(patch) = input.attributes.as_ref() {
            for (key, value) in patch {
                if value.is_null() {
                    self.attributes.remove(key);
                } else {
                    self.attributes.insert(key.clone(), value.clone());
                }
            }
        }
        for field in &input.clear_fields {
            match field.as_str() {
                "regionId" => self.region_id = None,
                "location" => self.location = None,
                "locationPrecision" => self.location_precision = None,
                "propertyId" => {}
                _ => return Err(field_error(field, "invalid")),
            }
        }
        Ok(self)
    }

    pub(super) fn set_text(&mut self, locale_code: &str, title: Option<&str>, description: Option<&str>) -> Result<()> {
        let entry = self.translations.entry(locale_code.to_string()).or_insert_with(|| Translation {
            title: String::new(),
            description: String::new(),
            origin: "SELLER".to_string(),
        });
        if let Some(value) = title {
            entry.title = text("title", value, TITLE_LIMIT)?;
        }
        if let Some(value) = description {
            entry.description = text("description", value, DESCRIPTION_LIMIT)?;
        }
        entry.origin = "SELLER".to_string();
        Ok(())
    }

    fn merge_translations(&mut self, list: &[TranslationInput]) -> Result<()> {
        for item in list {
            let code = locale(&item.locale)?;
            if item.title.trim().is_empty() {
                return Err(field_error("translations.title", "required"));
            }
            self.set_text(&code, Some(&item.title), Some(&item.description))?;
        }
        Ok(())
    }

    pub fn source_text(&self) -> (&str, &str) {
        self.source_locale
            .as_deref()
            .and_then(|code| self.translations.get(code))
            .map(|entry| (entry.title.as_str(), entry.description.as_str()))
            .unwrap_or(("", ""))
    }

    pub fn mirror(&self) -> [String; 4] {
        let (source_title, source_description) = self.source_text();
        let pick = |code: &str, title: bool| -> String {
            match self.translations.get(code) {
                Some(entry) if !entry.title.is_empty() => {
                    if title { entry.title.clone() } else { entry.description.clone() }
                }
                _ => (if title { source_title } else { source_description }).to_string(),
            }
        };
        [pick("en", true), pick("fr", true), pick("en", false), pick("fr", false)]
    }
}
