use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const GRANT: &str = "GRANT";
pub const REMOVE: &str = "REMOVE";
pub const MAX_ADJUST_CREDITS: i64 = 1_000_000;
pub const SOURCE_SETTING: &str = "SETTING";
pub const SOURCE_ENV: &str = "ENV";

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPricingView {
    pub cdf_per_credit: i64,
    pub tokens_per_credit: i64,
    pub cdf_source: String,
    pub tokens_source: String,
    pub updated_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPricingInput {
    pub cdf_per_credit: i64,
    pub tokens_per_credit: i64,
    pub reason: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentTermsQuery {
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentOwnerTermsView {
    pub owner_id: String,
    pub owner_name: String,
    pub own_price_cdf: Option<i32>,
    pub assistant_enabled: bool,
    pub balance_cdf: i64,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentOwnerTermsInput {
    pub cdf_per_credit: Option<i32>,
    pub assistant_enabled: bool,
    pub reason: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentOwnerTermsResult {
    pub owner_id: String,
    pub own_price_cdf: Option<i32>,
    pub effective_cdf_per_credit: i64,
    pub assistant_enabled: bool,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentAdjustmentInput {
    pub owner_id: String,
    pub direction: String,
    pub credits: Option<i64>,
    pub amount_cdf: Option<i64>,
    pub reason: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentAdjustmentView {
    pub ledger_id: String,
    pub record_number: String,
    pub owner_id: String,
    pub credits: i64,
    pub amount_cdf: i64,
    pub cdf_per_credit: i64,
    pub balance_cdf: i64,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPackCreateInput {
    pub credits: i32,
    pub active: Option<bool>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPackOrderInput {
    pub credits: Vec<i32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentLedgerQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentOwnerLedgerQuery {
    pub owner_id: String,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}
