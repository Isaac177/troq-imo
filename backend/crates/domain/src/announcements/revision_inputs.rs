use serde::Deserialize;
use utoipa::ToSchema;

use crate::announcements::offer_inputs::{LocationInput, PriceInput, TranslationInput, UpdateOfferInput};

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
    pub attributes: Option<serde_json::Map<String, serde_json::Value>>,
    pub translations: Option<Vec<TranslationInput>>,
    #[serde(default)]
    pub clear_fields: Vec<String>,
}

impl UpdateOfferRevisionInput {
    pub fn into_offer_input(self) -> UpdateOfferInput {
        UpdateOfferInput {
            expected_version: self.expected_version,
            category_id: self.category_id,
            listing_type: self.listing_type,
            source_locale: self.source_locale,
            title: self.title,
            description: self.description,
            price: self.price,
            region_id: self.region_id,
            location: self.location,
            location_precision: self.location_precision,
            hide_address: self.hide_address,
            hide_phone: self.hide_phone,
            attributes: self.attributes,
            property_id: None,
            translations: self.translations,
            clear_fields: self.clear_fields,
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
