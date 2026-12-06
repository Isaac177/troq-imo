use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct EventInput {
    pub kind: String,
    pub screen: Option<String>,
    pub target_type: Option<String>,
    pub target_id: Option<String>,
    pub query: Option<String>,
    #[schema(value_type = Option<Object>)]
    pub props: Option<Map<String, Value>>,
    pub occurred_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct IngestInput {
    pub device_id: String,
    pub session_id: String,
    pub events: Vec<EventInput>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct IngestResult {
    pub accepted: i64,
}

pub struct ValidEvent {
    pub kind: String,
    pub screen: Option<String>,
    pub target_type: Option<String>,
    pub target_id: Option<String>,
    pub query: Option<String>,
    pub props: Value,
    pub occurred_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
pub struct DaysQuery {
    pub days: Option<i64>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
pub struct SessionsQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
    pub active: Option<bool>,
    pub device_id: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct InsightsView {
    #[schema(value_type = Object)]
    pub data: Value,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RetentionInput {
    pub days: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RetentionView {
    pub days: i32,
    pub rolled_up_through: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MaintenanceView {
    pub days_rolled_up: i64,
    pub events_pruned: i64,
}
