use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

pub const LEVELS: [&str; 4] = ["NONE", "PHONE", "ID", "BUSINESS"];
pub const NOTE_MAX: usize = 500;
pub const LIMIT_DAYS_MAX: i64 = 365;

#[derive(Debug, Serialize, ToSchema, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct TrustView {
    pub owner_id: String,
    pub verification_level: String,
    pub active_strikes: i64,
    pub limited_until: Option<DateTime<Utc>>,
    pub response_rate: Option<f64>,
    pub response_sample: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct TrustEventView {
    pub id: String,
    pub owner_id: String,
    pub kind: String,
    pub reason_code: Option<String>,
    pub note: String,
    pub level: Option<String>,
    pub listing_id: Option<String>,
    pub expires_at: Option<DateTime<Utc>>,
    pub revoked_at: Option<DateTime<Utc>>,
    pub created_by: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct VerificationInput {
    pub level: String,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct StrikeInput {
    pub reason_code: String,
    pub listing_id: Option<String>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct LimitInput {
    pub days: Option<i64>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RevokeInput {
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct EventQuery {
    pub kind: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct ReasonQuery {
    pub category_id: Option<String>,
}

#[derive(Debug, Serialize, ToSchema, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct ReportReasonView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub category_path: Option<String>,
    pub position: i32,
}
