use serde::Serialize;
use utoipa::ToSchema;

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferPhotoView {
    pub id: String,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub alt: String,
    pub url: String,
    pub thumbnail_url: String,
    pub card_url: String,
    pub srcset: String,
    pub width: Option<i32>,
    pub height: Option<i32>,
}
