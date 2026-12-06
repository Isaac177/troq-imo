use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

pub const PENDING: &str = "PENDING";
pub const COMPLETED: &str = "COMPLETED";
pub const FAILED: &str = "FAILED";
pub const PROVIDERS: [&str; 3] = ["MPESA", "ORANGE", "AIRTEL"];
pub const MIN_AMOUNT_CDF: i64 = 1_000;
pub const MAX_AMOUNT_CDF: i64 = 5_000_000;
pub const PENDING_LIMIT: i64 = 3;
pub const REFERENCE_PREFIX: &str = "credit-topup-";

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TopupInput {
    pub owner_id: String,
    pub amount: i64,
    pub provider: String,
    pub phone: String,
    pub currency: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct TopupListQuery {
    pub owner_id: String,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct TopupOwnerQuery {
    pub owner_id: String,
}

#[derive(Debug, Clone, FromRow)]
pub struct TopupRow {
    pub id: String,
    pub city_id: String,
    pub owner_id: String,
    pub reference: String,
    pub amount: i64,
    pub currency: String,
    pub charged_amount: i64,
    pub rate_scaled: Option<i64>,
    pub provider: String,
    pub phone: String,
    pub state: String,
    pub deposit_id: Option<String>,
    pub reason: Option<String>,
    pub requested_by: String,
    pub created_at: DateTime<Utc>,
    pub settled_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TopupView {
    pub id: String,
    pub amount: i64,
    pub currency: String,
    pub charged_amount: i64,
    pub provider: String,
    pub phone_masked: String,
    pub state: String,
    pub reason: Option<String>,
    pub created_at: DateTime<Utc>,
    pub settled_at: Option<DateTime<Utc>>,
}

pub fn mask_phone(phone: &str) -> String {
    let digits: Vec<char> = phone.chars().collect();
    if digits.len() <= 6 {
        return phone.to_owned();
    }
    let head: String = digits[..4].iter().collect();
    let tail: String = digits[digits.len() - 3..].iter().collect();
    format!("{head}{}{tail}", "*".repeat(digits.len() - 7))
}

impl From<TopupRow> for TopupView {
    fn from(row: TopupRow) -> Self {
        Self {
            id: row.id,
            amount: row.amount,
            currency: row.currency,
            charged_amount: row.charged_amount,
            provider: row.provider,
            phone_masked: mask_phone(&row.phone),
            state: row.state,
            reason: row.reason,
            created_at: row.created_at,
            settled_at: row.settled_at,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn phones_are_masked_but_recognisable() {
        assert_eq!(mask_phone("+243812345678"), "+243*****678");
        assert_eq!(mask_phone("12345"), "12345");
    }
}
