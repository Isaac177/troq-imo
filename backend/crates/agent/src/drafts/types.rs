use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::{IntoParams, ToSchema};

pub const FORM_LIMIT_BYTES: usize = 64 * 1024;
pub const PHOTO_LIMIT: i64 = 12;

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct DraftListQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateDraftInput {
    pub owner_id: String,
    #[schema(value_type = Object)]
    pub form: Value,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SaveDraftInput {
    #[schema(value_type = Object)]
    pub form: Value,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AddDraftPhotoInput {
    pub file_name: String,
    pub mime_type: String,
    pub content_base64: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AttachDraftInput {
    pub property_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DraftPhotoView {
    pub id: String,
    pub file_name: String,
    pub size_bytes: i32,
    pub url: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyDraftView {
    pub id: String,
    pub owner_id: String,
    #[schema(value_type = Object)]
    pub form: Value,
    pub photos: Vec<DraftPhotoView>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DraftSummaryView {
    pub id: String,
    pub owner_id: String,
    pub owner_name: String,
    pub name_en: String,
    pub name_fr: String,
    pub property_type: Option<String>,
    pub neighborhood: String,
    pub photo_count: i64,
    pub cover_url: Option<String>,
    pub progress: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DraftAttachedView {
    pub attached: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DraftRemovedView {
    pub id: String,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct DraftRow {
    pub id: String,
    pub owner_id: String,
    pub form: Value,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct DraftSummaryRow {
    pub id: String,
    pub owner_id: String,
    pub owner_name: String,
    pub form: Value,
    pub updated_at: DateTime<Utc>,
    pub photo_count: i64,
    pub cover_key: Option<String>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct DraftPhotoRow {
    pub id: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i32,
    pub storage_key: String,
}
