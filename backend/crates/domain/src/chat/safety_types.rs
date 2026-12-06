use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

use super::types::ChatMessageView;

pub const REASONS: [&str; 5] = ["SPAM", "HARASSMENT", "FRAUD", "OFFENSIVE", "OTHER"];
pub const NOTE_LIMIT: usize = 500;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ReportInput {
    pub message_id: Option<String>,
    pub reason_code: String,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ResolveReport {
    pub status: String,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct ReportQuery {
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ChatReportView {
    pub id: String,
    pub conversation_id: String,
    pub kind: String,
    pub message_id: Option<String>,
    pub message_body: Option<String>,
    pub reporter_name: Option<String>,
    pub reported_name: Option<String>,
    pub reporter_user_id: Option<String>,
    pub reported_user_id: Option<String>,
    pub reason_code: String,
    pub note: Option<String>,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub resolved_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ChatReportDetail {
    pub report: ChatReportView,
    pub messages: Vec<ChatMessageView>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BlockView {
    pub blocked: bool,
}
