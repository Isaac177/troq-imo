use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const PENDING: &str = "PENDING";
pub const COMPLETED: &str = "COMPLETED";
pub const FAILED: &str = "FAILED";
pub const CANCELLED: &str = "CANCELLED";
pub const PURCHASE_STATUSES: [&str; 4] = [PENDING, COMPLETED, FAILED, CANCELLED];
pub const PROVIDERS: [&str; 3] = ["MPESA", "ORANGE", "AIRTEL"];
pub const PENDING_LIMIT: i64 = 5;
pub const MIN_CREDITS: i32 = 10;
pub const MAX_CREDITS: i32 = 100_000;

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentPackQuery {
    pub owner_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentCreditPackView {
    pub credits: i32,
    pub amount_cdf: i64,
    pub cdf_per_credit: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentCreditOffersView {
    pub packs: Vec<AgentCreditPackView>,
    pub min_credits: i32,
    pub max_credits: i32,
    pub cdf_per_credit: i64,
    pub tokens_per_credit: i64,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentAdminPackView {
    pub credits: i32,
    pub active: bool,
    pub sort_order: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPackUpdateInput {
    pub active: Option<bool>,
    pub credits: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPurchaseInput {
    pub owner_id: String,
    pub credits: i32,
    pub provider: String,
    pub phone: String,
    pub idempotency_key: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentPurchaseQuery {
    pub owner_id: String,
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentPurchaseAdminQuery {
    pub status: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPurchaseView {
    pub id: String,
    pub owner_id: String,
    pub owner_name: String,
    pub credits: i32,
    pub cdf_per_credit: i32,
    pub amount_cdf: i64,
    pub provider: String,
    pub phone: String,
    pub status: String,
    pub payment_ref: Option<String>,
    pub reason: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPurchaseDecisionInput {
    pub decision: String,
    pub payment_ref: Option<String>,
    pub reason: Option<String>,
    pub expected_version: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPurchaseDecisionView {
    pub id: String,
    pub status: String,
    pub version: i32,
    pub ledger_id: Option<String>,
}
