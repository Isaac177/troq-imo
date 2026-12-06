use serde::Deserialize;
use serde_json::{Map, Value};
use utoipa::ToSchema;

#[derive(Debug, Clone, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PriceInput {
    #[serde(default)]
    pub model: String,
    pub cdf: Option<String>,
    pub max_cdf: Option<String>,
    pub usd: Option<String>,
    pub max_usd: Option<String>,
    pub period: Option<String>,
    pub unit: Option<String>,
}

#[derive(Debug, Clone, Copy, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct LocationInput {
    pub lat: f64,
    pub lon: f64,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TranslationInput {
    pub locale: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub description: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateOfferInput {
    pub category_id: String,
    pub listing_type: String,
    pub source_locale: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub price: PriceInput,
    pub region_id: Option<String>,
    pub location: Option<LocationInput>,
    pub location_precision: Option<String>,
    #[serde(default)]
    pub hide_address: bool,
    #[serde(default)]
    pub hide_phone: bool,
    #[serde(default)]
    #[schema(value_type = Object)]
    pub attributes: Map<String, Value>,
    pub property_id: Option<String>,
    #[serde(default)]
    pub translations: Vec<TranslationInput>,
}

#[derive(Debug, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOfferInput {
    pub expected_version: i32,
    pub category_id: Option<String>,
    pub listing_type: Option<String>,
    pub source_locale: Option<String>,
    pub title: Option<String>,
    pub description: Option<String>,
    pub price: Option<PriceInput>,
    pub region_id: Option<String>,
    pub location: Option<LocationInput>,
    pub location_precision: Option<String>,
    pub hide_address: Option<bool>,
    pub hide_phone: Option<bool>,
    #[schema(value_type = Option<Object>)]
    pub attributes: Option<Map<String, Value>>,
    pub property_id: Option<String>,
    pub translations: Option<Vec<TranslationInput>>,
    #[serde(default)]
    pub clear_fields: Vec<String>,
}
