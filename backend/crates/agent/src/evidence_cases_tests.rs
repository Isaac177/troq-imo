use serde_json::{Map, Value};

use crate::evidence::{check, EvidenceError, PhotoObservation};
use crate::fact_specs::{core_facts, FactKind, FactSpec, PhotoPolicy};

const CASES: &str = include_str!("../../../../evals/agent/guards.json");

fn strings(value: Option<&Value>) -> Vec<String> {
    value.and_then(Value::as_array).map(|items| items.iter().filter_map(Value::as_str).map(String::from).collect()).unwrap_or_default()
}

fn kind(name: &str) -> FactKind {
    match name {
        "numeric" => FactKind::Numeric,
        "choice" => FactKind::Choice,
        "boolean" => FactKind::Boolean,
        "date" => FactKind::Date,
        _ => FactKind::Text,
    }
}

fn specs(document: &Value, profile: &str) -> Vec<FactSpec> {
    let mut specs = core_facts();
    for item in document["profiles"][profile].as_array().expect("profile is a list") {
        specs.push(FactSpec {
            key: item["key"].as_str().unwrap_or_default().to_string(),
            kind: kind(item["kind"].as_str().unwrap_or("text")),
            photo: item.get("photo").map(|photo| PhotoPolicy { auto_accept: photo["autoAccept"].as_f64() }),
            sensitive: item["sensitive"].as_bool().unwrap_or(false),
        });
    }
    specs
}

fn observed(case: &Value) -> Vec<PhotoObservation> {
    case["observed"]
        .as_array()
        .map(|items| {
            items
                .iter()
                .map(|item| PhotoObservation {
                    media_id: item["mediaId"].as_str().unwrap_or_default().to_string(),
                    key: item["key"].as_str().unwrap_or_default().to_string(),
                    value: item["value"].as_str().unwrap_or_default().to_string(),
                    confidence: item["confidence"].as_f64(),
                })
                .collect()
        })
        .unwrap_or_default()
}

#[test]
fn every_guard_case_gets_the_expected_outcome() {
    let document: Value = serde_json::from_str(CASES).expect("guards.json is valid JSON");
    let cases = document["cases"].as_array().expect("cases is a list");
    assert!(cases.len() >= 60, "the guard dataset must keep its coverage");
    for case in cases {
        let id = case["id"].as_str().unwrap_or("?");
        let owner_text = case["ownerText"].as_str().unwrap_or_default();
        let media = strings(case.get("media"));
        let values: Map<String, Value> = case["values"].as_object().cloned().unwrap_or_default();
        let profile = specs(&document, case["profile"].as_str().unwrap_or("real_estate"));
        let result = check(&profile, &values, &case["evidence"], owner_text, &media, &observed(case));
        let expect = case["expect"].as_str().unwrap_or_default();
        match (expect, result) {
            ("ok", Ok(items)) => {
                let wanted = strings(case.get("needsConfirmation"));
                let flagged: Vec<String> = items.iter().filter(|item| item.needs_confirmation).map(|item| item.field.clone()).collect();
                assert_eq!(flagged, wanted, "{id}: needs confirmation");
                if let Some(masked) = case["masked"].as_object() {
                    for (key, expected) in masked {
                        let found = items.iter().find(|item| &item.field == key).map(|item| item.value.as_str());
                        assert_eq!(found, expected.as_str(), "{id}: masked value of {key}");
                    }
                }
            }
            ("required", Err(EvidenceError::Required(fields))) => assert_eq!(fields, strings(case.get("fields")), "{id}: fields"),
            ("invalid", Err(EvidenceError::Invalid(field))) => assert_eq!(Some(field.as_str()), case["field"].as_str(), "{id}: field"),
            ("source_not_allowed", Err(EvidenceError::SourceNotAllowed(field))) => assert_eq!(Some(field.as_str()), case["field"].as_str(), "{id}: field"),
            ("ungrounded", Err(EvidenceError::Ungrounded(field))) => assert_eq!(Some(field.as_str()), case["field"].as_str(), "{id}: field"),
            (_, other) => panic!("{id}: expected {expect}, got {other:?}"),
        }
    }
}

#[test]
fn guard_cases_cover_every_launch_family() {
    let document: Value = serde_json::from_str(CASES).expect("guards.json is valid JSON");
    let profiles: Vec<&str> = document["cases"].as_array().expect("cases").iter().filter_map(|case| case["profile"].as_str()).collect();
    for family in ["real_estate", "vehicle", "electronics", "job", "service"] {
        assert!(profiles.contains(&family), "{family} has no guard case");
    }
}
