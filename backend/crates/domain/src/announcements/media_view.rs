use chrono::{DateTime, Utc};
use serde::Serialize;
use serde_json::Value;
use utoipa::ToSchema;

use super::media_urls::Resolved;

#[derive(Debug, sqlx::FromRow)]
pub struct OfferMediaRow {
    pub id: String,
    #[sqlx(rename = "listing_id")]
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
    pub public_key: Option<String>,
    pub width: Option<i32>,
    pub height: Option<i32>,
    pub derivatives: Value,
    pub processing_status: String,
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
    pub thumbnail_url: Option<String>,
    pub card_url: Option<String>,
    pub srcset: String,
    pub width: Option<i32>,
    pub height: Option<i32>,
    pub processing_status: String,
}

impl OfferMediaRow {
    pub fn into_view(self, photo: Resolved) -> OfferMediaView {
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
            url: photo.url,
            thumbnail_url: photo.thumbnail_url,
            card_url: photo.card_url,
            srcset: photo.srcset,
            width: photo.width,
            height: photo.height,
            processing_status: self.processing_status,
        }
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct OfferPhotoRow {
    pub id: String,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub storage_key: String,
    pub width: Option<i32>,
    pub height: Option<i32>,
    pub derivatives: Value,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferMediaRemoved {
    pub media_id: String,
}
