use serde_json::{json, Value};

pub const REPLACEABLE: [&str; 6] = ["price", "areaSqm", "plotAreaSqm", "bedrooms", "bathrooms", "rooms"];

pub fn is_replaceable(record_type: &str, field: &str) -> bool {
    record_type == "offer" && REPLACEABLE.contains(&field)
}

pub fn update_body(field: &str, replacement: &str, expected_version: i32) -> Option<Value> {
    let text = replacement.trim();
    if text.is_empty() || !REPLACEABLE.contains(&field) {
        return None;
    }
    let value = match field {
        "price" => {
            if !text.chars().all(|character| character.is_ascii_digit() || character == '.') {
                return None;
            }
            json!(text)
        }
        "areaSqm" | "plotAreaSqm" => json!(text.parse::<f64>().ok().filter(|number| number.is_finite() && *number >= 0.0)?),
        _ => json!(text.parse::<i16>().ok().filter(|number| *number >= 0)?),
    };
    let mut body = json!({ "expectedVersion": expected_version });
    body[field] = value;
    Some(body)
}

pub const CLEARABLE: [&str; 6] = ["areaSqm", "plotAreaSqm", "bedrooms", "bathrooms", "rooms", "documentType"];

pub fn clear_body(field: &str, expected_version: i32) -> Option<Value> {
    CLEARABLE.contains(&field).then(|| json!({ "expectedVersion": expected_version, "clearFields": [field] }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_typed_update_bodies() {
        assert_eq!(update_body("price", "900000", 3).unwrap(), json!({ "expectedVersion": 3, "price": "900000" }));
        assert_eq!(update_body("bedrooms", "4", 1).unwrap(), json!({ "expectedVersion": 1, "bedrooms": 4 }));
        assert_eq!(update_body("areaSqm", "120.5", 1).unwrap()["areaSqm"], json!(120.5));
    }

    #[test]
    fn rejects_bad_or_unsupported_replacements() {
        assert!(update_body("price", "9 000", 1).is_none());
        assert!(update_body("bedrooms", "-1", 1).is_none());
        assert!(update_body("documentType", "x", 1).is_none());
        assert!(update_body("rooms", "", 1).is_none());
    }

    #[test]
    fn clears_only_optional_facts() {
        assert_eq!(clear_body("bedrooms", 2).unwrap(), json!({ "expectedVersion": 2, "clearFields": ["bedrooms"] }));
        assert!(clear_body("price", 2).is_none());
    }

    #[test]
    fn only_post_numbers_can_be_replaced_in_place() {
        assert!(is_replaceable("offer", "price"));
        assert!(!is_replaceable("property", "bedrooms"));
        assert!(!is_replaceable("offer", "addressLine"));
    }
}
