use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const SORTS: [&str; 7] = ["name", "balance", "bought", "spent", "tasks", "tokens", "activity"];

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentConsumptionQuery {
    pub q: Option<String>,
    pub sort: Option<String>,
    pub descending: Option<bool>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentConsumptionOwnerView {
    pub owner_id: String,
    pub owner_name: String,
    pub cdf_per_credit: i64,
    pub assistant_enabled: bool,
    pub balance_cdf: i64,
    pub credits_bought: i64,
    pub credits_spent_month: i64,
    pub cdf_spent_month: i64,
    pub tasks_month: i64,
    pub tokens_month: i64,
    pub last_activity_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentConsumptionDayView {
    pub day: NaiveDate,
    pub credits: i64,
    pub cdf_charged: i64,
    pub tokens: i64,
    pub tasks: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentConsumptionSummaryView {
    pub credits_sold: i64,
    pub credits_granted: i64,
    pub credits_removed: i64,
    pub credits_consumed: i64,
    pub cdf_charged: i64,
    pub tokens: i64,
    pub tasks: i64,
    pub failed_tasks: i64,
    pub days: Vec<AgentConsumptionDayView>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentLedgerRowView {
    pub id: String,
    pub reason: String,
    pub amount_cdf: i64,
    pub credits: Option<i32>,
    pub note: Option<String>,
    pub task_id: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentConsumptionTaskView {
    pub id: String,
    pub status: String,
    pub model: Option<String>,
    pub credits: i32,
    pub cost_cdf: i64,
    pub input_tokens: i64,
    pub output_tokens: i64,
    pub step_count: i32,
    pub error_code: Option<String>,
    pub created_at: DateTime<Utc>,
}
