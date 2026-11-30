use serde::Deserialize;
use serde_json::Value;

pub const FACT_FIELDS: [&str; 27] = [
    "price",
    "documentType",
    "addressLine",
    "areaSqm",
    "plotAreaSqm",
    "bedrooms",
    "bathrooms",
    "rooms",
    "propertyType",
    "neighborhood",
    "furnishedState",
    "parkingSpaces",
    "floorNumber",
    "totalFloors",
    "yearBuilt",
    "buildingCondition",
    "waterSupply",
    "electricitySupply",
    "hasGuard",
    "hasFence",
    "hasCamera",
    "fencedPlot",
    "roadAccess",
    "distanceToMainRoadM",
    "availableFrom",
    "depositMonths",
    "minimumLeaseMonths",
];
const OWNER_ONLY: [&str; 23] = [
    "price",
    "documentType",
    "addressLine",
    "areaSqm",
    "plotAreaSqm",
    "neighborhood",
    "furnishedState",
    "parkingSpaces",
    "floorNumber",
    "totalFloors",
    "yearBuilt",
    "buildingCondition",
    "waterSupply",
    "electricitySupply",
    "hasGuard",
    "hasFence",
    "hasCamera",
    "fencedPlot",
    "roadAccess",
    "distanceToMainRoadM",
    "availableFrom",
    "depositMonths",
    "minimumLeaseMonths",
];
const NUMERIC: [&str; 13] = [
    "price",
    "areaSqm",
    "plotAreaSqm",
    "bedrooms",
    "bathrooms",
    "rooms",
    "parkingSpaces",
    "floorNumber",
    "totalFloors",
    "yearBuilt",
    "distanceToMainRoadM",
    "depositMonths",
    "minimumLeaseMonths",
];
const LOOSE_OWNER: [&str; 10] = [
    "furnishedState",
    "buildingCondition",
    "waterSupply",
    "electricitySupply",
    "hasGuard",
    "hasFence",
    "hasCamera",
    "fencedPlot",
    "roadAccess",
    "availableFrom",
];
const SOURCES: [&str; 4] = ["owner_request", "owner_answer", "photo", "existing_record"];

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EvidenceClaim {
    pub source: String,
    #[serde(default)]
    pub detail: String,
    #[serde(default)]
    pub media_ids: Vec<String>,
    pub confidence: Option<f64>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct CheckedEvidence {
    pub field: String,
    pub value: String,
    pub source: String,
    pub detail: String,
    pub media_ids: Vec<String>,
    pub confidence: Option<f64>,
    pub needs_confirmation: bool,
}

#[derive(Debug, PartialEq, Eq)]
pub enum EvidenceError {
    Required(Vec<String>),
    Invalid(String),
    SourceNotAllowed(String),
    Ungrounded(String),
}

impl EvidenceError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Required(_) => "AGENT_EVIDENCE_REQUIRED",
            Self::Invalid(_) => "AGENT_EVIDENCE_INVALID",
            Self::SourceNotAllowed(_) => "AGENT_EVIDENCE_SOURCE_NOT_ALLOWED",
            Self::Ungrounded(_) => "AGENT_EVIDENCE_UNGROUNDED",
        }
    }
}

pub fn value_text(value: &Value) -> String {
    match value {
        Value::String(text) => text.trim().to_string(),
        Value::Null => String::new(),
        other => other.to_string(),
    }
}

fn digits(text: &str) -> String {
    text.chars().filter(char::is_ascii_digit).collect()
}

fn mentions_number(owner_text: &str, value: &str) -> bool {
    let wanted = value.split('.').next().unwrap_or(value);
    let wanted = digits(wanted);
    if wanted.is_empty() {
        return false;
    }
    let mut current = String::new();
    for character in owner_text.chars().chain(std::iter::once(' ')) {
        if character.is_ascii_digit() {
            current.push(character);
        } else if matches!(character, ',' | '.' | ' ' | '\u{a0}' | '\u{202f}')
            && !current.is_empty()
        {
            continue;
        } else if !current.is_empty() {
            if current == wanted {
                return true;
            }
            current.clear();
        }
    }
    false
}

fn mentions_text(owner_text: &str, value: &str) -> bool {
    let wanted = value.trim().to_lowercase();
    !wanted.is_empty() && owner_text.to_lowercase().contains(&wanted)
}

pub fn check(
    arguments: &Value,
    evidence: &Value,
    owner_text: &str,
    known_media: &[String],
) -> Result<Vec<CheckedEvidence>, EvidenceError> {
    let claims: serde_json::Map<String, Value> = evidence.as_object().cloned().unwrap_or_default();
    let mut missing = Vec::new();
    let mut checked = Vec::new();
    for field in FACT_FIELDS {
        let value = value_text(arguments.get(field).unwrap_or(&Value::Null));
        if value.is_empty() {
            continue;
        }
        let Some(raw) = claims.get(field) else {
            missing.push(field.to_string());
            continue;
        };
        let claim: EvidenceClaim = serde_json::from_value(raw.clone())
            .map_err(|_| EvidenceError::Invalid(field.to_string()))?;
        if !SOURCES.contains(&claim.source.as_str()) {
            return Err(EvidenceError::Invalid(field.to_string()));
        }
        if claim.source == "photo" && OWNER_ONLY.contains(&field) {
            return Err(EvidenceError::SourceNotAllowed(field.to_string()));
        }
        if claim.source == "photo"
            && (claim.media_ids.is_empty()
                || claim.media_ids.iter().any(|id| !known_media.contains(id)))
        {
            return Err(EvidenceError::Invalid(field.to_string()));
        }
        if claim.source == "existing_record" && claim.detail.trim().is_empty() {
            return Err(EvidenceError::Invalid(field.to_string()));
        }
        if claim.source.starts_with("owner_") {
            let grounded = if NUMERIC.contains(&field) {
                mentions_number(owner_text, &value)
            } else if field == "addressLine" {
                mentions_text(owner_text, &value)
            } else {
                true
            };
            if !grounded {
                return Err(EvidenceError::Ungrounded(field.to_string()));
            }
        }
        if let Some(confidence) = claim.confidence {
            if !(0.0..=1.0).contains(&confidence) {
                return Err(EvidenceError::Invalid(field.to_string()));
            }
        }
        checked.push(CheckedEvidence {
            field: field.to_string(),
            value,
            needs_confirmation: claim.source == "photo",
            source: claim.source,
            detail: claim.detail.trim().chars().take(300).collect(),
            media_ids: claim.media_ids,
            confidence: claim.confidence,
        });
    }
    if missing.is_empty() {
        Ok(checked)
    } else {
        Err(EvidenceError::Required(missing))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    const TEXT: &str = "Rent the apartment in Himbi for 800,000 CDF per month, three bedrooms";

    #[test]
    fn every_fact_needs_evidence() {
        let error = check(&json!({ "price": "800000" }), &json!({}), TEXT, &[]).unwrap_err();
        assert_eq!(error, EvidenceError::Required(vec!["price".into()]));
    }

    #[test]
    fn owner_numbers_must_appear_in_the_owner_text() {
        let claim = json!({ "price": { "source": "owner_request", "detail": "stated rent" } });
        assert!(check(&json!({ "price": "800000" }), &claim, TEXT, &[]).is_ok());
        assert_eq!(
            check(&json!({ "price": "900000" }), &claim, TEXT, &[]).unwrap_err(),
            EvidenceError::Ungrounded("price".into())
        );
    }

    #[test]
    fn photos_cannot_prove_price_or_area() {
        let claim = json!({ "areaSqm": { "source": "photo", "mediaIds": ["m1"] } });
        let error = check(&json!({ "areaSqm": 120 }), &claim, TEXT, &["m1".into()]).unwrap_err();
        assert_eq!(error, EvidenceError::SourceNotAllowed("areaSqm".into()));
    }

    #[test]
    fn photo_evidence_needs_known_media_and_confirmation() {
        let claim =
            json!({ "bedrooms": { "source": "photo", "mediaIds": ["m1"], "confidence": 0.7 } });
        let checked = check(&json!({ "bedrooms": 3 }), &claim, "", &["m1".into()]).unwrap();
        assert!(checked[0].needs_confirmation);
        assert_eq!(
            check(&json!({ "bedrooms": 3 }), &claim, "", &["other".into()]).unwrap_err(),
            EvidenceError::Invalid("bedrooms".into())
        );
    }

    #[test]
    fn number_matching_ignores_separators_but_not_partial_numbers() {
        assert!(mentions_number("rent 1 200 000 CDF", "1200000"));
        assert!(!mentions_number("rent 12000 CDF", "1200"));
    }
}
