use kernel::error::{Error, Result};

use crate::messages::*;
use crate::pricing::{MAX_CDF_PER_CREDIT, MAX_TOKENS_PER_CREDIT, MIN_TOKENS_PER_CREDIT};
use crate::purchases::types::{MAX_CREDITS, MIN_CREDITS};
use super::types::{AgentAdjustmentInput, GRANT, MAX_ADJUST_CREDITS, REMOVE};
use super::types_consumption::SORTS;

pub fn pricing(cdf_per_credit: i64, tokens_per_credit: i64) -> Result<()> {
    if !(1..=MAX_CDF_PER_CREDIT).contains(&cdf_per_credit) {
        return Err(Error::bad_request(AGENT_PRICE_INVALID));
    }
    if !(MIN_TOKENS_PER_CREDIT..=MAX_TOKENS_PER_CREDIT).contains(&tokens_per_credit) {
        return Err(Error::bad_request(AGENT_TOKENS_INVALID));
    }
    Ok(())
}

pub fn owner_price(value: Option<i32>) -> Result<Option<i32>> {
    match value {
        None => Ok(None),
        Some(price) if (1..=MAX_CDF_PER_CREDIT as i32).contains(&price) => Ok(Some(price)),
        Some(_) => Err(Error::bad_request(AGENT_PRICE_INVALID)),
    }
}

pub fn note(value: Option<&str>) -> Option<String> {
    value.map(str::trim).filter(|text| !text.is_empty()).map(|text| text.chars().take(200).collect())
}

#[derive(Debug, PartialEq, Eq)]
pub struct Adjustment {
    pub remove: bool,
    pub credits: i64,
    pub amount_cdf: i64,
    pub reason: String,
}

pub fn adjustment(input: &AgentAdjustmentInput, cdf_per_credit: i64) -> Result<Adjustment> {
    let remove = match input.direction.as_str() {
        GRANT => false,
        REMOVE => true,
        _ => return Err(Error::bad_request(AGENT_ADJUST_INVALID)),
    };
    let reason = note(Some(&input.reason)).filter(|text| text.chars().count() >= 3).ok_or_else(|| Error::bad_request(AGENT_ADJUST_REASON_REQUIRED))?;
    let price = cdf_per_credit.max(1);
    let credits = match (input.credits, input.amount_cdf) {
        (Some(credits), None) => credits,
        (None, Some(amount)) if amount > 0 && amount % price == 0 => amount / price,
        (None, Some(_)) => return Err(Error::bad_request(AGENT_ADJUST_AMOUNT_INVALID)),
        _ => return Err(Error::bad_request(AGENT_ADJUST_INVALID)),
    };
    if !(1..=MAX_ADJUST_CREDITS).contains(&credits) {
        return Err(Error::bad_request(AGENT_CREDITS_INVALID));
    }
    Ok(Adjustment { remove, credits, amount_cdf: credits * price, reason })
}

pub fn pack_credits(value: i32) -> Result<i32> {
    if (MIN_CREDITS..=MAX_CREDITS).contains(&value) {
        Ok(value)
    } else {
        Err(Error::bad_request(AGENT_PACK_INVALID))
    }
}

pub fn pack_order(values: &[i32]) -> Result<()> {
    let mut seen = std::collections::HashSet::new();
    if values.is_empty() || values.len() > 100 || values.iter().any(|value| !seen.insert(*value)) {
        return Err(Error::bad_request(AGENT_PACK_INVALID));
    }
    Ok(())
}

pub fn sort(value: Option<&str>) -> Result<&'static str> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok("activity"),
        Some(candidate) => SORTS.iter().copied().find(|key| *key == candidate).ok_or_else(|| Error::bad_request(AGENT_SORT_INVALID)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input(direction: &str, credits: Option<i64>, amount: Option<i64>, reason: &str) -> AgentAdjustmentInput {
        AgentAdjustmentInput { owner_id: "o".into(), direction: direction.into(), credits, amount_cdf: amount, reason: reason.into() }
    }

    #[test]
    fn credits_are_priced_at_the_business_price() {
        let found = adjustment(&input("GRANT", Some(20), None, "Welcome gift"), 40).unwrap();
        assert_eq!((found.credits, found.amount_cdf, found.remove), (20, 800, false));
    }

    #[test]
    fn an_amount_must_be_a_whole_number_of_credits() {
        assert_eq!(adjustment(&input("GRANT", None, Some(1000), "Gift"), 50).unwrap().credits, 20);
        assert!(adjustment(&input("GRANT", None, Some(1010), "Gift"), 50).is_err());
    }

    #[test]
    fn a_reason_is_required_and_one_size_only() {
        assert!(adjustment(&input("REMOVE", Some(5), None, "  "), 50).is_err());
        assert!(adjustment(&input("REMOVE", Some(5), Some(250), "Fix"), 50).is_err());
        assert!(adjustment(&input("REMOVE", None, None, "Fix"), 50).is_err());
        assert!(adjustment(&input("MOVE", Some(5), None, "Fix"), 50).is_err());
        assert!(adjustment(&input("GRANT", Some(0), None, "Fix"), 50).is_err());
    }

    #[test]
    fn prices_must_be_in_range() {
        assert!(pricing(50, 500).is_ok());
        assert!(pricing(0, 500).is_err());
        assert!(pricing(50, 49).is_err());
        assert!(pricing(50, 100_001).is_err());
        assert!(owner_price(Some(0)).is_err());
        assert_eq!(owner_price(None).unwrap(), None);
    }

    #[test]
    fn pack_order_rejects_duplicates() {
        assert!(pack_order(&[100, 500]).is_ok());
        assert!(pack_order(&[100, 100]).is_err());
        assert!(pack_order(&[]).is_err());
    }

    #[test]
    fn sort_defaults_to_recent_activity() {
        assert_eq!(sort(None).unwrap(), "activity");
        assert_eq!(sort(Some("spent")).unwrap(), "spent");
        assert!(sort(Some("password")).is_err());
    }
}
