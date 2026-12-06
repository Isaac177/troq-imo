use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct TrashQuery {
    pub kind: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct TrashRow {
    pub kind: String,
    pub id: String,
    pub title: String,
    pub record_number: i64,
    pub city_id: String,
    pub status: String,
    pub deleted_at: DateTime<Utc>,
    pub deleted_by: Option<String>,
    pub deleted_by_name: Option<String>,
    pub deletion_reason: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TrashItemView {
    pub kind: String,
    pub id: String,
    pub record_number: String,
    pub title: String,
    pub status: String,
    pub deleted_at: DateTime<Utc>,
    pub deleted_by: Option<String>,
    pub deleted_by_name: Option<String>,
    pub deletion_reason: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DeleteInput {
    pub reason: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PurgeInput {
    pub reason: Option<String>,
    pub dry_run: Option<bool>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TableCount {
    pub table: String,
    pub rows: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PurgeReport {
    pub counts: Vec<TableCount>,
    pub total: i64,
    pub files: i64,
    pub applied: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TrashActionView {
    pub kind: String,
    pub id: String,
    pub status: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct CleanupScanQuery {
    pub prefix: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CleanupTargetView {
    pub code: String,
    pub matching: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CleanupScanView {
    pub prefix: String,
    pub targets: Vec<CleanupTargetView>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CleanupInput {
    pub prefix: String,
    pub targets: Vec<String>,
}
