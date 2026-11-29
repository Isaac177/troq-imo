use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{
    PROPERTY_DOCUMENT_TYPE_INVALID, PROPERTY_TYPE_CODE_INVALID, PROPERTY_TYPE_REQUIRED,
    PROPERTY_TYPE_REQUIRED_FIELD_MISSING, PROPERTY_VALUE_OUT_OF_RANGE,
};
use super::types::PropertyTypeFields;

const MAX_DOCUMENT_TYPE_LENGTH: usize = 40;
const MAX_AREA_SQM: f64 = 500_000.0;
const MAX_PLOT_AREA_SQM: f64 = 5_000_000.0;
const MAX_ROOM_COUNT: i16 = 200;

pub fn column(field: &str) -> Option<&'static str> {
    match field {
        "area" => Some("area_sqm"),
        "plotArea" => Some("plot_area_sqm"),
        "bedrooms" => Some("bedrooms"),
        "bathrooms" => Some("bathrooms"),
        "rooms" => Some("rooms"),
        "documentType" => Some("document_type"),
        _ => None,
    }
}

fn property_type_code(value: Option<String>) -> Result<Option<String>> {
    match value.map(|text| text.trim().to_ascii_uppercase()).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(code) => {
            let valid = code.len() <= 32
                && code.chars().next().is_some_and(|c| c.is_ascii_uppercase())
                && code
                    .chars()
                    .all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_');
            if valid {
                Ok(Some(code))
            } else {
                Err(Error::bad_request(PROPERTY_TYPE_CODE_INVALID))
            }
        }
    }
}

fn document_type(value: Option<String>) -> Result<Option<String>> {
    match value.map(|text| text.trim().to_ascii_uppercase()).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(text)
            if text.len() <= MAX_DOCUMENT_TYPE_LENGTH
                && text.chars().all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_') =>
        {
            Ok(Some(text))
        }
        Some(_) => Err(Error::bad_request(PROPERTY_DOCUMENT_TYPE_INVALID)),
    }
}

fn decimal(field: &str, value: Option<f64>, max: f64) -> Result<Option<f64>> {
    match value {
        None => Ok(None),
        Some(value) if value.is_finite() && (0.0..=max).contains(&value) => Ok(Some(value)),
        Some(_) => Err(Error::bad_request(PROPERTY_VALUE_OUT_OF_RANGE).with_params(json!({ "field": field, "max": max }))),
    }
}

fn count(field: &str, value: Option<i16>) -> Result<Option<i16>> {
    match value {
        None => Ok(None),
        Some(value) if (0..=MAX_ROOM_COUNT).contains(&value) => Ok(Some(value)),
        Some(_) => Err(Error::bad_request(PROPERTY_VALUE_OUT_OF_RANGE).with_params(json!({ "field": field, "max": MAX_ROOM_COUNT }))),
    }
}

pub fn validate_values(fields: PropertyTypeFields, required_fields: &[String]) -> Result<PropertyTypeFields> {
    let code = property_type_code(fields.property_type)?;
    let validated = PropertyTypeFields {
        property_type: code.clone(),
        area_sqm: decimal("areaSqm", fields.area_sqm, MAX_AREA_SQM)?,
        plot_area_sqm: decimal("plotAreaSqm", fields.plot_area_sqm, MAX_PLOT_AREA_SQM)?,
        bedrooms: count("bedrooms", fields.bedrooms)?,
        bathrooms: count("bathrooms", fields.bathrooms)?,
        rooms: count("rooms", fields.rooms)?,
        document_type: document_type(fields.document_type)?,
    };
    if code.is_none() {
        if validated.has_values() {
            return Err(Error::bad_request(PROPERTY_TYPE_REQUIRED));
        }
        return Ok(validated);
    }
    for field in required_fields {
        if !validated.has_field(field) {
            return Err(Error::bad_request(PROPERTY_TYPE_REQUIRED_FIELD_MISSING).with_params(json!({ "field": field })));
        }
    }
    Ok(validated)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn plot() -> PropertyTypeFields {
        PropertyTypeFields {
            property_type: Some("plot".into()),
            plot_area_sqm: Some(800.0),
            document_type: Some("title_deed".into()),
            ..PropertyTypeFields::default()
        }
    }

    #[test]
    fn required_fields_must_be_present() {
        let required = vec!["plotArea".to_string()];
        assert!(validate_values(plot(), &required).is_ok());
        let mut missing = plot();
        missing.plot_area_sqm = None;
        assert_eq!(
            validate_values(missing, &required).unwrap_err().code().as_str(),
            "PROPERTY_TYPE_REQUIRED_FIELD_MISSING"
        );
        assert!(validate_values(plot(), &[]).is_ok());
    }

    #[test]
    fn values_are_normalised_and_bounded() {
        let valid = validate_values(plot(), &[]).unwrap();
        assert_eq!(valid.property_type.as_deref(), Some("PLOT"));
        assert_eq!(valid.document_type.as_deref(), Some("TITLE_DEED"));
        let mut negative = plot();
        negative.area_sqm = Some(-1.0);
        assert!(validate_values(negative, &[]).is_err());
        let mut untyped = PropertyTypeFields { area_sqm: Some(10.0), ..PropertyTypeFields::default() };
        assert_eq!(validate_values(untyped.clone(), &[]).unwrap_err().code().as_str(), "PROPERTY_TYPE_REQUIRED");
        untyped.area_sqm = None;
        assert!(validate_values(untyped, &[]).is_ok());
    }

    #[test]
    fn fields_map_to_their_columns() {
        assert_eq!(column("plotArea"), Some("plot_area_sqm"));
        assert_eq!(column("documentType"), Some("document_type"));
        assert_eq!(column("units"), None);
    }
}
