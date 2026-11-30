use serde::Deserialize;
use utoipa::ToSchema;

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
