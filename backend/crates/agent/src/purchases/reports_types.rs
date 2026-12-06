use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentPaymentsSummaryQuery {
    pub from: Option<String>,
    pub to: Option<String>,
    pub currency: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentMovementQuery {
    pub kind: Option<String>,
    pub q: Option<String>,
    pub from: Option<String>,
    pub to: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Default, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PaymentBucket {
    pub count: i64,
    pub amount: i64,
    pub credits: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ProviderTotal {
    pub provider: String,
    pub count: i64,
    pub amount: i64,
}

#[derive(Debug, Default, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdjustmentBucket {
    pub count: i64,
    pub credits: i64,
    pub amount_cdf: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentPaymentsSummary {
    pub currency: String,
    pub currencies: Vec<String>,
    pub pending: PaymentBucket,
    pub completed: PaymentBucket,
    pub failed: PaymentBucket,
    pub cancelled: PaymentBucket,
    pub providers: Vec<ProviderTotal>,
    pub granted: AdjustmentBucket,
    pub removed: AdjustmentBucket,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct MovementRow {
    pub id: String,
    pub owner_id: String,
    pub owner_name: String,
    pub reason: String,
    pub amount_cdf: i64,
    pub credits: Option<i32>,
    pub note: Option<String>,
    pub created_at: DateTime<Utc>,
    pub city_id: String,
    pub record_number: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentMovementView {
    pub id: String,
    pub record_number: String,
    pub owner_id: String,
    pub owner_name: String,
    pub kind: String,
    pub amount_cdf: i64,
    pub credits: Option<i32>,
    pub note: Option<String>,
    pub created_at: DateTime<Utc>,
}

pub fn kind_of(reason: &str, amount_cdf: i64) -> &'static str {
    match (reason, amount_cdf < 0) {
        ("TOPUP", _) => "TOPUP",
        (_, true) => "REMOVE",
        _ => "GRANT",
    }
}

impl From<MovementRow> for AgentMovementView {
    fn from(row: MovementRow) -> Self {
        Self {
            record_number: format_for_city_code(NumberScope::LedgerEntry, &row.city_id, row.record_number).unwrap_or_default(),
            kind: kind_of(&row.reason, row.amount_cdf).to_owned(),
            id: row.id,
            owner_id: row.owner_id,
            owner_name: row.owner_name,
            amount_cdf: row.amount_cdf,
            credits: row.credits,
            note: row.note,
            created_at: row.created_at,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn movements_are_classified_by_reason_and_sign() {
        assert_eq!(kind_of("TOPUP", 5000), "TOPUP");
        assert_eq!(kind_of("ADJUSTMENT", 5000), "GRANT");
        assert_eq!(kind_of("ADJUSTMENT", -5000), "REMOVE");
    }
}
