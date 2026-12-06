use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

pub const ACTIVE: &str = "ACTIVE";
pub const ARCHIVED: &str = "ARCHIVED";
pub const PENDING: &str = "PENDING";
pub const APPROVED: &str = "APPROVED";
pub const REJECTED: &str = "REJECTED";
pub const CANCELLED: &str = "CANCELLED";

pub const REJECTION_REASONS: &[&str] = &[
    "PAYMENT_NOT_RECEIVED",
    "AMOUNT_MISMATCH",
    "REFERENCE_INVALID",
    "DUPLICATE_REQUEST",
    "OTHER",
];

pub const PLAN_COLUMNS: &str = "p.id, p.code, p.name_en, p.name_fr, p.active_offer_limit, p.price_cdf, p.period_days, p.is_free, p.position, p.status, p.version, p.created_at";

#[derive(Debug, Clone, FromRow)]
pub struct PlanRow {
    pub id: String,
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub active_offer_limit: i32,
    pub price_cdf: i64,
    pub period_days: Option<i32>,
    pub is_free: bool,
    pub position: i32,
    pub status: String,
    pub version: i32,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SubscriptionPlanView {
    pub id: String,
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub active_offer_limit: i32,
    pub price_cdf: i64,
    pub period_days: Option<i32>,
    pub is_free: bool,
    pub position: i32,
    pub status: String,
    pub version: i32,
    pub created_at: DateTime<Utc>,
}

impl From<PlanRow> for SubscriptionPlanView {
    fn from(row: PlanRow) -> Self {
        Self {
            id: row.id,
            code: row.code,
            name_en: row.name_en,
            name_fr: row.name_fr,
            active_offer_limit: row.active_offer_limit,
            price_cdf: row.price_cdf,
            period_days: row.period_days,
            is_free: row.is_free,
            position: row.position,
            status: row.status,
            version: row.version,
            created_at: row.created_at,
        }
    }
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PlanQuery {
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateSubscriptionPlanInput {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub active_offer_limit: i32,
    pub price_cdf: i64,
    pub period_days: i32,
    pub position: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateSubscriptionPlanInput {
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub active_offer_limit: Option<i32>,
    pub price_cdf: Option<i64>,
    pub period_days: Option<i32>,
    pub position: Option<i32>,
    pub status: Option<String>,
    pub expected_version: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PlanQuotaView {
    pub plan: SubscriptionPlanView,
    pub limit: i32,
    pub used: i64,
    pub remaining: i64,
    pub subscription_ends_at: Option<DateTime<Utc>>,
    pub pending_payment: Option<PlanPaymentView>,
}

#[derive(Debug, Clone, FromRow)]
pub struct PaymentRow {
    pub id: String,
    pub owner_id: String,
    pub owner_name: String,
    pub plan_id: String,
    pub plan_code: String,
    pub plan_name_en: String,
    pub plan_name_fr: String,
    pub amount_cdf: i64,
    pub currency: String,
    pub charged_amount: i64,
    pub rate_scaled: Option<i64>,
    pub status: String,
    pub payment_ref: Option<String>,
    pub note: Option<String>,
    pub reason_code: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub city_id: String,
    pub record_number: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PlanPaymentView {
    pub id: String,
    pub record_number: String,
    pub owner_id: String,
    pub owner_name: String,
    pub owner_logo_url: Option<String>,
    pub plan_id: String,
    pub plan_code: String,
    pub plan_name_en: String,
    pub plan_name_fr: String,
    pub amount_cdf: i64,
    pub currency: String,
    pub charged_amount: i64,
    pub cdf_per_unit: Option<f64>,
    pub status: String,
    pub payment_ref: Option<String>,
    pub note: Option<String>,
    pub reason_code: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
}

impl From<PaymentRow> for PlanPaymentView {
    fn from(row: PaymentRow) -> Self {
        Self {
            record_number: format_for_city_code(NumberScope::PlanPayment, &row.city_id, row.record_number).unwrap_or_default(),
            id: row.id,
            owner_id: row.owner_id,
            owner_name: row.owner_name,
            owner_logo_url: None,
            plan_id: row.plan_id,
            plan_code: row.plan_code,
            plan_name_en: row.plan_name_en,
            plan_name_fr: row.plan_name_fr,
            amount_cdf: row.amount_cdf,
            currency: row.currency,
            charged_amount: row.charged_amount,
            cdf_per_unit: row.rate_scaled.map(crate::currency_rates::convert::unscaled),
            status: row.status,
            payment_ref: row.payment_ref,
            note: row.note,
            reason_code: row.reason_code,
            decided_at: row.decided_at,
            version: row.version,
            created_at: row.created_at,
        }
    }
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PaymentQuery {
    pub status: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PlanPaymentRequestInput {
    pub plan_id: String,
    pub payment_ref: String,
    pub note: Option<String>,
    pub currency: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PlanPaymentActionInput {
    pub expected_version: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DecidePlanPaymentInput {
    pub decision: String,
    pub reason_code: Option<String>,
    pub expected_version: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PlanPaymentDecisionView {
    pub id: String,
    pub status: String,
    pub version: i32,
    pub subscription_id: Option<String>,
}
