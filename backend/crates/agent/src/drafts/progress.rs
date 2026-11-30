use serde_json::Value;

const TEXT_FIELDS: [&str; 7] = ["nameEn", "nameFr", "propertyType", "neighborhood", "addressLine", "descriptionEn", "descriptionFr"];

fn text<'a>(form: &'a Value, field: &str) -> &'a str {
    form.get(field).and_then(Value::as_str).map(str::trim).unwrap_or_default()
}

fn has_number(form: &Value, field: &str) -> bool {
    form.get(field).and_then(Value::as_f64).is_some_and(|value| value > 0.0)
}

pub fn progress(form: &Value, photo_count: i64) -> i32 {
    let mut done = TEXT_FIELDS.iter().filter(|field| !text(form, field).is_empty()).count();
    if has_number(form, "areaSqm") || has_number(form, "plotAreaSqm") {
        done += 1;
    }
    if photo_count > 0 {
        done += 1;
    }
    let total = TEXT_FIELDS.len() + 2;
    ((done * 100) / total) as i32
}

pub fn read_text(form: &Value, field: &str) -> String {
    text(form, field).to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn empty_form_has_no_progress() {
        assert_eq!(progress(&json!({}), 0), 0);
    }

    #[test]
    fn counts_text_area_and_photos() {
        let form = json!({ "nameEn": "Villa", "nameFr": "Villa", "areaSqm": 120 });
        assert_eq!(progress(&form, 2), 44);
    }

    #[test]
    fn complete_form_reaches_one_hundred() {
        let form = json!({ "nameEn": "a", "nameFr": "a", "propertyType": "HOUSE", "neighborhood": "n", "addressLine": "x", "descriptionEn": "d", "descriptionFr": "d", "plotAreaSqm": 300 });
        assert_eq!(progress(&form, 1), 100);
    }
}
