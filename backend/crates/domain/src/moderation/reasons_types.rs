use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminReasonQuery {
    pub search: Option<String>,
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ReasonInput {
    pub name_en: String,
    pub name_fr: String,
    pub category_id: Option<String>,
    pub position: Option<i32>,
    pub active: Option<bool>,
}

#[derive(Debug, Clone, Serialize, ToSchema, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct AdminReasonView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
    pub position: i32,
    pub active: bool,
    pub report_count: i64,
    pub updated_at: DateTime<Utc>,
}
