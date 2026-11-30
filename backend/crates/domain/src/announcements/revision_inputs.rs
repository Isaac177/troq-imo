use serde::Deserialize;
use utoipa::ToSchema;

use crate::announcements::offer_inputs::UpdateOfferInput;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateOfferRevisionInput {
    #[serde(default)]
    pub expected_offer_version: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOfferRevisionInput {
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
    pub offer_kind: Option<String>,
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
}

impl UpdateOfferRevisionInput {
    pub fn into_offer_input(self) -> UpdateOfferInput {
        UpdateOfferInput {
            expected_version: self.expected_version,
            title_en: self.title_en,
            title_fr: self.title_fr,
            description_en: self.description_en,
            description_fr: self.description_fr,
            price: self.price,
            price_on_request: self.price_on_request,
            area_sqm: self.area_sqm,
            plot_area_sqm: self.plot_area_sqm,
            bedrooms: self.bedrooms,
            bathrooms: self.bathrooms,
            rooms: self.rooms,
            document_type: self.document_type,
            clear_fields: self.clear_fields,
            property_type: self.property_type,
            neighborhood: self.neighborhood,
            address_line: self.address_line,
            latitude: self.latitude,
            longitude: self.longitude,
            amenities: self.amenities,
            house_rules_en: self.house_rules_en,
            house_rules_fr: self.house_rules_fr,
            pets_policy: self.pets_policy,
            smoking_policy: self.smoking_policy,
            offer_kind: self.offer_kind,
            property_id: None,
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferRevisionDecisionInput {
    pub decision: String,
    #[serde(default)]
    pub reason_code: Option<String>,
    #[serde(default)]
    pub guidance: Option<String>,
    pub expected_version: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RevisionMediaInput {
    pub expected_revision_version: i32,
    pub file_name: String,
    pub mime_type: String,
    pub content_base64: String,
    #[serde(default)]
    pub alt_en: String,
    #[serde(default)]
    pub alt_fr: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RevisionMediaFromPropertyInput {
    pub expected_revision_version: i32,
    pub property_media_ids: Vec<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateRevisionMediaInput {
    pub expected_revision_version: i32,
    pub alt_en: Option<String>,
    pub alt_fr: Option<String>,
    pub is_cover: Option<bool>,
    pub position: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ReorderRevisionMediaInput {
    pub expected_revision_version: i32,
    pub media_ids: Vec<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RemoveRevisionMediaInput {
    pub expected_revision_version: i32,
}
