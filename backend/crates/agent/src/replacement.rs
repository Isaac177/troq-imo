use serde_json::{json, Value};

use crate::fact_specs::PRICE;

const PRICED_MODELS: [&str; 3] = ["FIXED", "NEGOTIABLE", "FROM"];

pub fn is_replaceable(record_type: &str, field: &str, numeric_attribute: bool) -> bool {
    record_type == "offer" && (field == PRICE || numeric_attribute)
}

pub fn is_clearable(record_type: &str, field: &str, known_attribute: bool) -> bool {
    record_type == "offer" && field != PRICE && known_attribute
}

fn number_value(text: &str) -> Option<Value> {
    let parsed = text.parse::<f64>().ok().filter(|number| number.is_finite() && *number >= 0.0)?;
    if parsed.fract() == 0.0 && parsed <= i64::MAX as f64 {
        Some(json!(parsed as i64))
    } else {
        Some(json!(parsed))
    }
}

pub fn update_body(field: &str, replacement: &str, expected_version: i32, current_model: Option<&str>) -> Option<Value> {
    let text = replacement.trim();
    if text.is_empty() {
        return None;
    }
    if field == PRICE {
        if !text.chars().all(|character| character.is_ascii_digit()) {
            return None;
        }
        let model = current_model.filter(|model| PRICED_MODELS.contains(model)).unwrap_or("FIXED");
        return Some(json!({ "expectedVersion": expected_version, "price": { "model": model, "cdf": text } }));
    }
    let value = number_value(text)?;
    Some(json!({ "expectedVersion": expected_version, "attributes": { field: value } }))
}

pub fn clear_body(field: &str, expected_version: i32) -> Value {
    json!({ "expectedVersion": expected_version, "attributes": { field: Value::Null } })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_typed_update_bodies() {
        assert_eq!(
            update_body("bedrooms", "4", 1, None).unwrap(),
            json!({ "expectedVersion": 1, "attributes": { "bedrooms": 4 } })
        );
        assert_eq!(
            update_body("area_m2", "85.5", 1, None).unwrap(),
            json!({ "expectedVersion": 1, "attributes": { "area_m2": 85.5 } })
        );
        assert_eq!(
            update_body("price", "800000", 2, Some("NEGOTIABLE")).unwrap(),
            json!({ "expectedVersion": 2, "price": { "model": "NEGOTIABLE", "cdf": "800000" } })
        );
        assert_eq!(update_body("price", "8e5", 2, None), None);
        assert_eq!(update_body("bedrooms", "-1", 1, None), None);
        assert_eq!(update_body("bedrooms", " ", 1, None), None);
    }

    #[test]
    fn clearing_sets_the_attribute_to_null() {
        assert_eq!(clear_body("bedrooms", 2), json!({ "expectedVersion": 2, "attributes": { "bedrooms": null } }));
    }

    #[test]
    fn only_offer_numeric_facts_and_price_are_replaceable() {
        assert!(is_replaceable("offer", "price", false));
        assert!(is_replaceable("offer", "bedrooms", true));
        assert!(!is_replaceable("offer", "document_type", false));
        assert!(!is_replaceable("property", "price", true));
        assert!(!is_clearable("offer", "price", true));
        assert!(is_clearable("offer", "make", true));
    }
}
