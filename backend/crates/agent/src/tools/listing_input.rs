use serde_json::{Map, Value};

const NON_INPUT: [&str; 4] = ["evidence", "standalone", "regionName", "listingId"];

pub fn fact_values(arguments: &Value) -> Map<String, Value> {
    let mut values = Map::new();
    if let Some(attributes) = arguments.get("attributes").and_then(Value::as_object) {
        for (key, value) in attributes {
            if !value.is_null() {
                values.insert(key.clone(), value.clone());
            }
        }
    }
    if let Some(price) = arguments.get("price") {
        for (source, key) in [("cdf", crate::fact_specs::PRICE), ("maxCdf", crate::fact_specs::PRICE_MAX)] {
            if let Some(value) = price.get(source).filter(|value| !value.is_null()) {
                values.insert(key.to_string(), value.clone());
            }
        }
    }
    if let Some(name) = arguments.get("regionName").filter(|value| value.is_string()) {
        values.insert(crate::fact_specs::REGION.to_string(), name.clone());
    }
    values
}

pub fn body(arguments: &Value, extra: Value) -> Result<Value, String> {
    let mut merged = arguments.as_object().cloned().ok_or_else(|| "AGENT_TOOL_ARGUMENTS_INVALID".to_string())?;
    for key in NON_INPUT {
        merged.remove(key);
    }
    for (key, value) in extra.as_object().cloned().unwrap_or_default() {
        merged.entry(key).or_insert(value);
    }
    Ok(Value::Object(merged))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn facts_come_from_attributes_price_and_region_name() {
        let arguments = json!({
            "attributes": { "make": "TOYOTA", "year": null },
            "price": { "model": "FIXED", "cdf": "9500000", "maxCdf": "10000000" },
            "regionName": "Himbi",
        });
        let values = fact_values(&arguments);
        assert_eq!(values.get("make"), Some(&json!("TOYOTA")));
        assert_eq!(values.get("price"), Some(&json!("9500000")));
        assert_eq!(values.get("price_max"), Some(&json!("10000000")));
        assert_eq!(values.get("region"), Some(&json!("Himbi")));
        assert!(!values.contains_key("year"));
    }

    #[test]
    fn body_drops_tool_only_fields_and_keeps_given_values() {
        let arguments = json!({ "title": "A", "evidence": {}, "listingId": "x", "sourceLocale": "fr" });
        let merged = body(&arguments, json!({ "sourceLocale": "en", "expectedVersion": 3 })).unwrap();
        assert_eq!(merged, json!({ "title": "A", "sourceLocale": "fr", "expectedVersion": 3 }));
    }
}
