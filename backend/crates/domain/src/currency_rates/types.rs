use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;

use super::convert::unscaled;

#[derive(Debug, Clone, FromRow)]
pub struct CurrentRate {
    pub currency: String,
    pub rate_scaled: i64,
    pub effective_from: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicRateView {
    pub currency: String,
    pub cdf_per_unit: f64,
    pub effective_from: DateTime<Utc>,
}

impl From<CurrentRate> for PublicRateView {
    fn from(row: CurrentRate) -> Self {
        Self { currency: row.currency, cdf_per_unit: unscaled(row.rate_scaled), effective_from: row.effective_from }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetRateInput {
    pub cdf_per_unit: f64,
}
