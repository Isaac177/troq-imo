use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct TrustListQuery {
    pub search: Option<String>,
    pub level: Option<String>,
    pub flag: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Serialize, ToSchema, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct TrustOwnerView {
    pub owner_id: String,
    pub display_name: String,
    pub kind: String,
    pub verification_level: String,
    pub active_strikes: i64,
    pub limited_until: Option<DateTime<Utc>>,
    pub response_rate: Option<f64>,
    pub response_sample: i32,
    pub updated_at: Option<DateTime<Utc>>,
}
