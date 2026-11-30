use serde_json::Value;

pub const MIN_DESCRIPTION_WORDS: usize = 100;
const DESCRIPTION_FIELDS: [&str; 2] = ["descriptionEn", "descriptionFr"];

pub fn check(arguments: &Value) -> Result<(), String> {
    for field in DESCRIPTION_FIELDS {
        let Some(text) = arguments.get(field).and_then(Value::as_str) else {
            continue;
        };
        if text.trim().is_empty() {
            continue;
        }
        if text.split_whitespace().count() < MIN_DESCRIPTION_WORDS {
            return Err(format!("AGENT_DESCRIPTION_TOO_SHORT:{field}"));
        }
    }
    Ok(())
}
