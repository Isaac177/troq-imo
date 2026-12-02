use serde::Deserialize;
use serde_json::{Map, Value};

use crate::evidence_numbers::mentions_number;
use crate::fact_specs::{mask, FactKind, FactSpec};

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

#[derive(Debug, Clone, PartialEq)]
pub struct PhotoObservation {
    pub media_id: String,
    pub key: String,
    pub value: String,
    pub confidence: Option<f64>,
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
        Value::Array(items) => items.iter().map(value_text).collect::<Vec<_>>().join(","),
        Value::Object(map) => ["min", "max"]
            .iter()
            .filter_map(|key| map.get(*key))
            .map(value_text)
            .collect::<Vec<_>>()
            .join("-"),
        other => other.to_string(),
    }
}

fn numbers_in(value: &Value) -> Vec<String> {
    match value {
        Value::Object(map) => ["min", "max"].iter().filter_map(|key| map.get(*key)).flat_map(numbers_in).collect(),
        Value::Null | Value::Array(_) => Vec::new(),
        other => {
            let text = value_text(other);
            if text.is_empty() { Vec::new() } else { vec![text] }
        }
    }
}

fn squeeze(text: &str) -> String {
    text.chars().filter(|character| character.is_alphanumeric()).flat_map(char::to_lowercase).collect()
}

fn mentions_text(owner_text: &str, value: &str, sensitive: bool) -> bool {
    if sensitive {
        let wanted = squeeze(value);
        return !wanted.is_empty() && squeeze(owner_text).contains(&wanted);
    }
    let wanted = value.trim().to_lowercase();
    !wanted.is_empty() && owner_text.to_lowercase().contains(&wanted)
}

fn owner_grounded(spec: &FactSpec, value: &Value, owner_text: &str) -> bool {
    match spec.kind {
        FactKind::Numeric => {
            let numbers = numbers_in(value);
            !numbers.is_empty() && numbers.iter().all(|number| mentions_number(owner_text, number))
        }
        FactKind::Text => mentions_text(owner_text, &value_text(value), spec.sensitive),
        FactKind::Choice | FactKind::Boolean | FactKind::Date => true,
    }
}

fn same_value(left: &str, right: &str) -> bool {
    let (left, right) = (left.trim(), right.trim());
    if left.eq_ignore_ascii_case(right) {
        return true;
    }
    matches!((left.parse::<f64>(), right.parse::<f64>()), (Ok(a), Ok(b)) if a == b)
}

fn photo_support(spec: &FactSpec, value: &str, media_ids: &[String], observed: &[PhotoObservation]) -> Option<Option<f64>> {
    let matches: Vec<&PhotoObservation> = observed
        .iter()
        .filter(|item| item.key == spec.key && media_ids.contains(&item.media_id))
        .filter(|item| spec.kind == FactKind::Numeric || same_value(&item.value, value))
        .collect();
    if matches.is_empty() {
        return None;
    }
    let lowest = matches.iter().filter_map(|item| item.confidence).fold(None, |low: Option<f64>, next| Some(low.map_or(next, |current| current.min(next))));
    Some(lowest)
}

fn lower_of(left: Option<f64>, right: Option<f64>) -> Option<f64> {
    match (left, right) {
        (Some(a), Some(b)) => Some(a.min(b)),
        (a, b) => a.or(b),
    }
}

pub fn check(
    specs: &[FactSpec],
    values: &Map<String, Value>,
    evidence: &Value,
    owner_text: &str,
    known_media: &[String],
    observed: &[PhotoObservation],
) -> Result<Vec<CheckedEvidence>, EvidenceError> {
    let claims: Map<String, Value> = evidence.as_object().cloned().unwrap_or_default();
    let mut missing = Vec::new();
    let mut checked = Vec::new();
    for spec in specs {
        let Some(raw_value) = values.get(&spec.key) else { continue };
        let value = value_text(raw_value);
        if value.is_empty() {
            continue;
        }
        let Some(raw) = claims.get(&spec.key) else {
            missing.push(spec.key.clone());
            continue;
        };
        let claim: EvidenceClaim = serde_json::from_value(raw.clone()).map_err(|_| EvidenceError::Invalid(spec.key.clone()))?;
        if !SOURCES.contains(&claim.source.as_str()) {
            return Err(EvidenceError::Invalid(spec.key.clone()));
        }
        if let Some(confidence) = claim.confidence {
            if !(0.0..=1.0).contains(&confidence) {
                return Err(EvidenceError::Invalid(spec.key.clone()));
            }
        }
        let mut confidence = claim.confidence;
        let mut needs_confirmation = false;
        if claim.source == "photo" {
            let Some(policy) = &spec.photo else {
                return Err(EvidenceError::SourceNotAllowed(spec.key.clone()));
            };
            if claim.media_ids.is_empty() || claim.media_ids.iter().any(|id| !known_media.contains(id)) {
                return Err(EvidenceError::Invalid(spec.key.clone()));
            }
            let Some(seen) = photo_support(spec, &value, &claim.media_ids, observed) else {
                return Err(EvidenceError::Ungrounded(spec.key.clone()));
            };
            confidence = lower_of(claim.confidence, seen);
            let accepted = matches!((policy.auto_accept, confidence), (Some(threshold), Some(found)) if found >= threshold);
            needs_confirmation = !accepted;
        }
        if claim.source == "existing_record" && claim.detail.trim().is_empty() {
            return Err(EvidenceError::Invalid(spec.key.clone()));
        }
        if claim.source.starts_with("owner_") && !owner_grounded(spec, raw_value, owner_text) {
            return Err(EvidenceError::Ungrounded(spec.key.clone()));
        }
        checked.push(CheckedEvidence {
            field: spec.key.clone(),
            value: if spec.sensitive { mask(&value) } else { value },
            needs_confirmation,
            source: claim.source,
            detail: if spec.sensitive { String::new() } else { claim.detail.trim().chars().take(300).collect() },
            media_ids: claim.media_ids,
            confidence,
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
    use crate::fact_specs::{core_facts, PhotoPolicy};
    use serde_json::json;

    const TEXT: &str = "Rent the apartment in Himbi for 800,000 CDF per month, three bedrooms";

    fn specs() -> Vec<FactSpec> {
        let mut specs = core_facts();
        specs.push(FactSpec { key: "bedrooms".into(), kind: FactKind::Numeric, photo: Some(PhotoPolicy { auto_accept: None }), sensitive: false });
        specs.push(FactSpec { key: "area_m2".into(), kind: FactKind::Numeric, photo: None, sensitive: false });
        specs.push(FactSpec { key: "make".into(), kind: FactKind::Choice, photo: Some(PhotoPolicy { auto_accept: Some(0.9) }), sensitive: false });
        specs.push(FactSpec { key: "imei".into(), kind: FactKind::Text, photo: None, sensitive: true });
        specs
    }

    fn values(value: Value) -> Map<String, Value> {
        value.as_object().cloned().unwrap_or_default()
    }

    #[test]
    fn every_fact_needs_evidence() {
        let error = check(&specs(), &values(json!({ "price": "800000" })), &json!({}), TEXT, &[], &[]).unwrap_err();
        assert_eq!(error, EvidenceError::Required(vec!["price".into()]));
    }

    #[test]
    fn owner_numbers_must_appear_in_the_owner_text() {
        let claim = json!({ "price": { "source": "owner_request", "detail": "stated rent" } });
        assert!(check(&specs(), &values(json!({ "price": "800000" })), &claim, TEXT, &[], &[]).is_ok());
        assert_eq!(
            check(&specs(), &values(json!({ "price": "900000" })), &claim, TEXT, &[], &[]).unwrap_err(),
            EvidenceError::Ungrounded("price".into())
        );
    }

    #[test]
    fn photos_cannot_prove_owner_only_facts() {
        let claim = json!({ "area_m2": { "source": "photo", "mediaIds": ["m1"] } });
        let error = check(&specs(), &values(json!({ "area_m2": 120 })), &claim, TEXT, &["m1".into()], &[]).unwrap_err();
        assert_eq!(error, EvidenceError::SourceNotAllowed("area_m2".into()));
    }

    #[test]
    fn photo_counts_need_an_observation_and_confirmation() {
        let claim = json!({ "bedrooms": { "source": "photo", "mediaIds": ["m1"], "confidence": 0.7 } });
        let seen = [PhotoObservation { media_id: "m1".into(), key: "bedrooms".into(), value: "1".into(), confidence: Some(0.8) }];
        let checked = check(&specs(), &values(json!({ "bedrooms": 3 })), &claim, "", &["m1".into()], &seen).unwrap();
        assert!(checked[0].needs_confirmation);
        assert_eq!(checked[0].confidence, Some(0.7));
        assert_eq!(
            check(&specs(), &values(json!({ "bedrooms": 3 })), &claim, "", &["m1".into()], &[]).unwrap_err(),
            EvidenceError::Ungrounded("bedrooms".into())
        );
        assert_eq!(
            check(&specs(), &values(json!({ "bedrooms": 3 })), &claim, "", &["other".into()], &seen).unwrap_err(),
            EvidenceError::Invalid("bedrooms".into())
        );
    }

    #[test]
    fn choice_from_photo_must_match_the_observed_value() {
        let claim = json!({ "make": { "source": "photo", "mediaIds": ["m1"] } });
        let seen = [PhotoObservation { media_id: "m1".into(), key: "make".into(), value: "TOYOTA".into(), confidence: Some(0.95) }];
        let accepted = check(&specs(), &values(json!({ "make": "TOYOTA" })), &claim, "", &["m1".into()], &seen).unwrap();
        assert!(!accepted[0].needs_confirmation);
        assert_eq!(
            check(&specs(), &values(json!({ "make": "NISSAN" })), &claim, "", &["m1".into()], &seen).unwrap_err(),
            EvidenceError::Ungrounded("make".into())
        );
    }

    #[test]
    fn low_confidence_choice_needs_confirmation() {
        let claim = json!({ "make": { "source": "photo", "mediaIds": ["m1"] } });
        let seen = [PhotoObservation { media_id: "m1".into(), key: "make".into(), value: "TOYOTA".into(), confidence: Some(0.6) }];
        let checked = check(&specs(), &values(json!({ "make": "TOYOTA" })), &claim, "", &["m1".into()], &seen).unwrap();
        assert!(checked[0].needs_confirmation);
    }

    #[test]
    fn sensitive_values_are_grounded_in_the_owner_text_and_stored_masked() {
        let claim = json!({ "imei": { "source": "owner_request", "detail": "IMEI 356789012345678" } });
        let text = "Selling my phone, IMEI 35 678901 234567 8";
        let checked = check(&specs(), &values(json!({ "imei": "356789012345678" })), &claim, text, &[], &[]).unwrap();
        assert_eq!(checked[0].value, "****5678");
        assert!(checked[0].detail.is_empty());
        assert_eq!(
            check(&specs(), &values(json!({ "imei": "111111111111111" })), &claim, text, &[], &[]).unwrap_err(),
            EvidenceError::Ungrounded("imei".into())
        );
    }

    #[test]
    fn photos_never_prove_sensitive_values() {
        let claim = json!({ "imei": { "source": "photo", "mediaIds": ["m1"] } });
        let error = check(&specs(), &values(json!({ "imei": "356789012345678" })), &claim, "", &["m1".into()], &[]).unwrap_err();
        assert_eq!(error, EvidenceError::SourceNotAllowed("imei".into()));
    }

    #[test]
    fn ranges_need_both_bounds_in_the_owner_text() {
        let specs = vec![FactSpec::owner_only("salary", FactKind::Numeric)];
        let claim = json!({ "salary": { "source": "owner_request" } });
        let salary = values(json!({ "salary": { "min": 900000, "max": 1400000 } }));
        assert!(check(&specs, &salary, &claim, "Salary between 900 000 and 1 400 000 CDF", &[], &[]).is_ok());
        assert_eq!(
            check(&specs, &salary, &claim, "Salary 900 000 CDF", &[], &[]).unwrap_err(),
            EvidenceError::Ungrounded("salary".into())
        );
    }

    #[test]
    fn number_matching_ignores_separators_but_not_partial_numbers() {
        assert!(mentions_number("rent 1 200 000 CDF", "1200000"));
        assert!(!mentions_number("rent 12000 CDF", "1200"));
    }

    #[test]
    fn values_without_a_spec_are_not_facts() {
        assert!(check(&specs(), &values(json!({ "colour": "RED" })), &json!({}), "", &[], &[]).unwrap().is_empty());
    }
}
