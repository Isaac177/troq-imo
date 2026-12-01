use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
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

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct AgentPurchaseRow {
    pub id: String,
    pub owner_id: String,
    pub owner_name: String,
    pub city_id: String,
    pub record_number: i64,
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

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPurchaseView {
    pub id: String,
    pub record_number: String,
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

impl From<AgentPurchaseRow> for AgentPurchaseView {
    fn from(row: AgentPurchaseRow) -> Self {
        Self {
            record_number: format_for_city_code(NumberScope::CreditPurchase, &row.city_id, row.record_number).unwrap_or_default(),
            id: row.id,
            owner_id: row.owner_id,
            owner_name: row.owner_name,
            credits: row.credits,
            cdf_per_credit: row.cdf_per_credit,
            amount_cdf: row.amount_cdf,
            provider: row.provider,
            phone: row.phone,
            status: row.status,
            payment_ref: row.payment_ref,
            reason: row.reason,
            decided_at: row.decided_at,
            version: row.version,
            created_at: row.created_at,
        }
    }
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
