use std::collections::HashSet;

use kernel::error::{Error, Result};
use serde_json::json;

use super::category_types::CategoryLimitInput;
use super::messages::PLAN_CATEGORY_LIMIT_INVALID;

pub const MAX_ITEMS: usize = 500;
pub const MAX_WEIGHT_HUNDREDTHS: i32 = 10_000;
pub const MAX_ACTIVE_LIMIT: i32 = 10_000;

fn invalid(field: &str, reason: &str) -> Error {
    Error::bad_request(PLAN_CATEGORY_LIMIT_INVALID).with_params(json!({ "field": field, "reason": reason }))
}

pub fn weight_hundredths(value: f64) -> Result<i32> {
    if !value.is_finite() || value < 0.0 {
        return Err(invalid("weight", "range"));
    }
    let scaled = value * 100.0;
    let rounded = scaled.round();
    if (scaled - rounded).abs() > 1e-6 {
        return Err(invalid("weight", "precision"));
    }
    if rounded > f64::from(MAX_WEIGHT_HUNDREDTHS) {
        return Err(invalid("weight", "range"));
    }
    Ok(rounded as i32)
}

pub fn active_limit(value: Option<i32>) -> Result<Option<i32>> {
    match value {
        Some(limit) if !(0..=MAX_ACTIVE_LIMIT).contains(&limit) => Err(invalid("activeLimit", "range")),
        other => Ok(other),
    }
}

pub fn items(input: &[CategoryLimitInput]) -> Result<Vec<(String, i32, Option<i32>)>> {
    if input.len() > MAX_ITEMS {
        return Err(invalid("items", "too_many"));
    }
    let mut seen = HashSet::new();
    let mut out = Vec::with_capacity(input.len());
    for item in input {
        let category_id = item.category_id.trim();
        if category_id.is_empty() || !seen.insert(category_id.to_string()) {
            return Err(invalid("categoryId", "duplicate"));
        }
        out.push((category_id.to_string(), weight_hundredths(item.weight)?, active_limit(item.active_limit)?));
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn item(category: &str, weight: f64, limit: Option<i32>) -> CategoryLimitInput {
        CategoryLimitInput { category_id: category.into(), weight, active_limit: limit }
    }

    #[test]
    fn weights_keep_two_decimals_and_a_ceiling() {
        assert_eq!(weight_hundredths(0.5).unwrap(), 50);
        assert_eq!(weight_hundredths(1.25).unwrap(), 125);
        assert_eq!(weight_hundredths(0.0).unwrap(), 0);
        assert!(weight_hundredths(0.333).is_err());
        assert!(weight_hundredths(-1.0).is_err());
        assert!(weight_hundredths(100.01).is_err());
        assert!(weight_hundredths(f64::NAN).is_err());
    }

    #[test]
    fn limits_are_bounded() {
        assert_eq!(active_limit(None).unwrap(), None);
        assert_eq!(active_limit(Some(0)).unwrap(), Some(0));
        assert!(active_limit(Some(-1)).is_err());
        assert!(active_limit(Some(10_001)).is_err());
    }

    #[test]
    fn duplicates_and_blank_categories_are_rejected() {
        assert!(items(&[item("cat-a", 1.0, None), item("cat-a", 2.0, None)]).is_err());
        assert!(items(&[item(" ", 1.0, None)]).is_err());
        let ok = items(&[item("cat-a", 1.0, Some(3)), item("cat-b", 0.5, None)]).unwrap();
        assert_eq!(ok, vec![("cat-a".to_string(), 100, Some(3)), ("cat-b".to_string(), 50, None)]);
    }
}
