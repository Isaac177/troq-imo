use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{
    PROPERTY_TYPE_CODE_INVALID, PROPERTY_TYPE_FIELD_UNKNOWN, PROPERTY_TYPE_ICON_INVALID,
    PROPERTY_TYPE_NAME_INVALID, PROPERTY_TYPE_OFFER_KINDS_REQUIRED,
    PROPERTY_TYPE_OFFER_KIND_INVALID, PROPERTY_TYPE_REQUIRED_FIELD_NOT_DECLARED,
    PROPERTY_TYPE_REQUIRED_FIELD_UNKNOWN, PROPERTY_TYPE_STATUS_INVALID,
};
use super::types::PropertyTypeInput;

pub const FIELDS: [&str; 23] = [
    "area",
    "plotArea",
    "bedrooms",
    "bathrooms",
    "rooms",
    "documentType",
    "furnished",
    "parking",
    "floor",
    "totalFloors",
    "yearBuilt",
    "condition",
    "water",
    "electricity",
    "guard",
    "fence",
    "camera",
    "fencedPlot",
    "roadAccess",
    "distanceToMainRoad",
    "availableFrom",
    "depositMonths",
    "minLeaseMonths",
];
const MAX_NAME_LENGTH: usize = 80;
const MAX_ICON_LENGTH: usize = 48;
const MAX_CODE_LENGTH: usize = 32;
const MAX_BASE_LENGTH: usize = 28;
const MAX_OFFER_KIND_LENGTH: usize = 24;

pub struct ValidatedPropertyType {
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
    pub fields: Vec<String>,
    pub required_fields: Vec<String>,
    pub offer_kinds: Vec<String>,
}

fn name(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > MAX_NAME_LENGTH {
        return Err(Error::bad_request(PROPERTY_TYPE_NAME_INVALID));
    }
    Ok(trimmed.to_string())
}

fn icon(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty()
        || trimmed.len() > MAX_ICON_LENGTH
        || !trimmed.chars().all(|c| c.is_ascii_alphanumeric())
    {
        return Err(Error::bad_request(PROPERTY_TYPE_ICON_INVALID));
    }
    Ok(trimmed.to_string())
}

fn offer_kind_code(value: &str) -> Result<String> {
    let trimmed = value.trim();
    let valid = !trimmed.is_empty()
        && trimmed.len() <= MAX_OFFER_KIND_LENGTH
        && trimmed
            .chars()
            .next()
            .is_some_and(|c| c.is_ascii_lowercase())
        && trimmed
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_');
    if valid {
        Ok(trimmed.to_string())
    } else {
        Err(Error::bad_request(PROPERTY_TYPE_OFFER_KIND_INVALID))
    }
}

pub fn status_filter(status: Option<&str>) -> Result<Option<bool>> {
    match status.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some("ACTIVE") => Ok(Some(true)),
        Some("RETIRED") => Ok(Some(false)),
        Some(_) => Err(Error::bad_request(PROPERTY_TYPE_STATUS_INVALID)
            .with_params(json!({ "allowed": ["ACTIVE", "RETIRED"] }))),
    }
}

pub fn validate(input: &PropertyTypeInput) -> Result<ValidatedPropertyType> {
    let mut fields: Vec<String> = Vec::new();
    for value in &input.fields {
        let field = value.trim();
        if !FIELDS.contains(&field) {
            return Err(Error::bad_request(PROPERTY_TYPE_FIELD_UNKNOWN)
                .with_params(json!({ "field": field })));
        }
        if !fields.iter().any(|known| known == field) {
            fields.push(field.to_string());
        }
    }
    let mut required_fields: Vec<String> = Vec::new();
    for value in &input.required_fields {
        let field = value.trim();
        if !FIELDS.contains(&field) {
            return Err(Error::bad_request(PROPERTY_TYPE_REQUIRED_FIELD_UNKNOWN)
                .with_params(json!({ "field": field })));
        }
        if !fields.iter().any(|known| known == field) {
            return Err(
                Error::bad_request(PROPERTY_TYPE_REQUIRED_FIELD_NOT_DECLARED)
                    .with_params(json!({ "field": field })),
            );
        }
        if !required_fields.iter().any(|known| known == field) {
            required_fields.push(field.to_string());
        }
    }
    let mut offer_kinds: Vec<String> = Vec::new();
    for value in &input.offer_kinds {
        let code = offer_kind_code(value)?;
        if !offer_kinds.contains(&code) {
            offer_kinds.push(code);
        }
    }
    if offer_kinds.is_empty() {
        return Err(Error::bad_request(PROPERTY_TYPE_OFFER_KINDS_REQUIRED));
    }
    Ok(ValidatedPropertyType {
        name_en: name(&input.name_en)?,
        name_fr: name(&input.name_fr)?,
        icon: icon(&input.icon)?,
        fields,
        required_fields,
        offer_kinds,
    })
}

pub fn code_from_name(value: &str) -> Result<String> {
    let mut code = String::new();
    for character in value.trim().chars() {
        if character.is_ascii_alphanumeric() {
            code.push(character.to_ascii_uppercase());
        } else if !code.ends_with('_') && !code.is_empty() {
            code.push('_');
        }
    }
    let code: String = code
        .trim_end_matches('_')
        .chars()
        .take(MAX_BASE_LENGTH)
        .collect();
    let code = code.trim_end_matches('_').to_string();
    let valid = !code.is_empty() && code.chars().next().is_some_and(|c| c.is_ascii_uppercase());
    if valid {
        Ok(code)
    } else {
        Err(Error::bad_request(PROPERTY_TYPE_CODE_INVALID))
    }
}

pub fn existing_code(value: &str) -> Result<String> {
    let trimmed = value.trim();
    let valid = !trimmed.is_empty()
        && trimmed.len() <= MAX_CODE_LENGTH
        && trimmed
            .chars()
            .next()
            .is_some_and(|c| c.is_ascii_uppercase())
        && trimmed
            .chars()
            .all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_');
    if valid {
        Ok(trimmed.to_string())
    } else {
        Err(Error::bad_request(PROPERTY_TYPE_CODE_INVALID))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input() -> PropertyTypeInput {
        PropertyTypeInput {
            name_en: "Plot".into(),
            name_fr: "Terrain".into(),
            icon: "LandPlot".into(),
            sort_order: None,
            active: None,
            fields: vec!["area".into(), "area".into(), "plotArea".into()],
            required_fields: vec!["plotArea".into(), "plotArea".into()],
            offer_kinds: vec!["sale".into(), "sale".into()],
        }
    }

    #[test]
    fn generates_upper_snake_codes_from_names() {
        assert_eq!(code_from_name(" Guest house ").unwrap(), "GUEST_HOUSE");
        assert!(code_from_name("---").is_err());
    }

    #[test]
    fn fields_and_offer_kinds_are_validated_and_deduped() {
        let valid = validate(&input()).unwrap();
        assert_eq!(valid.fields, vec!["area", "plotArea"]);
        assert_eq!(valid.required_fields, vec!["plotArea"]);
        assert_eq!(valid.offer_kinds, vec!["sale"]);
        let mut bad = input();
        bad.fields = vec!["pool".into()];
        assert!(validate(&bad).is_err());
        let mut bad = input();
        bad.required_fields = vec!["bedrooms".into()];
        assert!(validate(&bad).is_err());
        let mut bad = input();
        bad.offer_kinds.clear();
        assert!(validate(&bad).is_err());
    }

    #[test]
    fn statuses_accept_only_active_and_retired() {
        assert_eq!(status_filter(Some("ACTIVE")).unwrap(), Some(true));
        assert_eq!(status_filter(Some("RETIRED")).unwrap(), Some(false));
        assert_eq!(status_filter(None).unwrap(), None);
        assert!(status_filter(Some("DRAFT")).is_err());
    }
}
