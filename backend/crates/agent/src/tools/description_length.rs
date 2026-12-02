use serde_json::Value;

fn words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn short(text: &str, minimum: usize) -> bool {
    !text.trim().is_empty() && words(text) < minimum
}

pub fn check(arguments: &Value, minimum: usize) -> Result<(), String> {
    if let Some(text) = arguments.get("description").and_then(Value::as_str) {
        if short(text, minimum) {
            return Err("AGENT_DESCRIPTION_TOO_SHORT:description".to_string());
        }
    }
    let translations = arguments.get("translations").and_then(Value::as_array).cloned().unwrap_or_default();
    for item in translations {
        let text = item.get("description").and_then(Value::as_str).unwrap_or_default();
        if short(text, minimum) {
            let locale = item.get("locale").and_then(Value::as_str).unwrap_or_default();
            return Err(format!("AGENT_DESCRIPTION_TOO_SHORT:{locale}"));
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn short_descriptions_are_refused_with_the_field() {
        assert_eq!(check(&json!({ "description": "two words" }), 5), Err("AGENT_DESCRIPTION_TOO_SHORT:description".to_string()));
        assert!(check(&json!({ "description": "one two three four five" }), 5).is_ok());
        assert!(check(&json!({}), 5).is_ok());
    }

    #[test]
    fn translations_are_checked_too() {
        let arguments = json!({ "translations": [{ "locale": "fr", "description": "court" }] });
        assert_eq!(check(&arguments, 3), Err("AGENT_DESCRIPTION_TOO_SHORT:fr".to_string()));
    }
}
