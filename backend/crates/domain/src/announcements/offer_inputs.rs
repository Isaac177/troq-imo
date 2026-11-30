use serde::Deserialize;
use utoipa::ToSchema;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateOfferInput {
    pub property_id: Option<String>,
    pub offer_kind: String,
    #[serde(default)]
    pub title_en: String,
    #[serde(default)]
    pub title_fr: String,
    #[serde(default)]
    pub description_en: String,
    #[serde(default)]
    pub description_fr: String,
    #[serde(default)]
    pub price: String,
    #[serde(default)]
    pub price_on_request: bool,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub property_type: Option<String>,
    #[serde(default)]
    pub neighborhood: String,
    #[serde(default)]
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    #[serde(default)]
    pub amenities: Vec<String>,
    #[serde(default)]
    pub house_rules_en: String,
    #[serde(default)]
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOfferInput {
    pub expected_version: i32,
    pub title_en: Option<String>,
    pub title_fr: Option<String>,
    pub description_en: Option<String>,
    pub description_fr: Option<String>,
    pub price: Option<String>,
    pub price_on_request: Option<bool>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    #[serde(default)]
    pub clear_fields: Vec<String>,
    pub property_type: Option<String>,
    pub neighborhood: Option<String>,
    pub address_line: Option<String>,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub amenities: Option<Vec<String>>,
    pub house_rules_en: Option<String>,
    pub house_rules_fr: Option<String>,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub offer_kind: Option<String>,
    pub property_id: Option<String>,
}
