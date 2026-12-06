use kernel::error::{Error, Result};
use sqlx::PgPool;

use super::convert::{minor_for_cdf, CDF};
use super::messages::CURRENCY_RATE_UNAVAILABLE;
use super::queries;
use super::validators;

#[derive(Debug, Clone)]
pub struct Charge {
    pub currency: String,
    pub amount: i64,
    pub rate_scaled: Option<i64>,
}

impl Charge {
    pub fn cdf(amount: i64) -> Self {
        Self { currency: CDF.to_owned(), amount, rate_scaled: None }
    }
}

pub fn parse(value: Option<&str>) -> Result<String> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok(CDF.to_owned()),
        Some(text) if text.eq_ignore_ascii_case(CDF) => Ok(CDF.to_owned()),
        Some(text) => validators::currency(text),
    }
}

async fn rate_for(pool: &PgPool, currency: &str) -> Result<i64> {
    queries::current(pool, Some(currency))
        .await?
        .into_iter()
        .next()
        .map(|rate| rate.rate_scaled)
        .ok_or_else(|| Error::conflict(CURRENCY_RATE_UNAVAILABLE))
}

pub async fn from_cdf(pool: &PgPool, cdf: i64, currency: &str) -> Result<Charge> {
    if currency == CDF {
        return Ok(Charge::cdf(cdf));
    }
    let rate = rate_for(pool, currency).await?;
    Ok(Charge { currency: currency.to_owned(), amount: minor_for_cdf(cdf, rate), rate_scaled: Some(rate) })
}
