use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct EngagementEventInput {
    pub event_type: String,
    pub value: Option<i64>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RecordEngagementInput {
    pub visitor_id: String,
    pub session_id: String,
    pub source: Option<String>,
    pub device: Option<String>,
    pub events: Vec<EngagementEventInput>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct EngagementRecorded {
    pub recorded: u32,
}

#[derive(Debug, Clone)]
pub struct EngagementRow {
    pub event_type: &'static str,
    pub value: i32,
}

#[derive(Debug, Clone)]
pub struct ValidEngagement {
    pub visitor_id: String,
    pub session_id: String,
    pub source: Option<&'static str>,
    pub device: Option<&'static str>,
    pub rows: Vec<EngagementRow>,
}
