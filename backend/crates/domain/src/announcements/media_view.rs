use chrono::{DateTime, Utc};
use serde::Serialize;
use utoipa::ToSchema;

#[derive(Debug, sqlx::FromRow)]
pub struct OfferMediaRow {
    pub id: String,
    pub offer_id: String,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i32,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub storage_key: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferMediaView {
    pub id: String,
    pub offer_id: String,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i32,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub url: Option<String>,
}

impl OfferMediaRow {
    pub fn into_view(self, url: Option<String>) -> OfferMediaView {
        OfferMediaView {
            id: self.id,
            offer_id: self.offer_id,
            position: self.position,
            is_cover: self.is_cover,
            alt_en: self.alt_en,
            alt_fr: self.alt_fr,
            file_name: self.file_name,
            mime_type: self.mime_type,
            size_bytes: self.size_bytes,
            status: self.status,
            created_at: self.created_at,
            url,
        }
    }
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferPhotoRow {
    pub id: String,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub storage_key: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferMediaRemoved {
    pub media_id: String,
}
