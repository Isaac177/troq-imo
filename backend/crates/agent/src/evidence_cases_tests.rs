use serde_json::Value;

use crate::evidence::{check, EvidenceError};

const CASES: &str = include_str!("../../../../evals/agent/guards.json");

fn strings(value: Option<&Value>) -> Vec<String> {
    value.and_then(Value::as_array).map(|items| items.iter().filter_map(Value::as_str).map(String::from).collect()).unwrap_or_default()
}

#[test]
fn every_guard_case_gets_the_expected_outcome() {
    let document: Value = serde_json::from_str(CASES).expect("guards.json is valid JSON");
    let cases = document["cases"].as_array().expect("cases is a list");
    assert!(cases.len() >= 25, "the guard dataset must keep its coverage");
    for case in cases {
        let id = case["id"].as_str().unwrap_or("?");
        let owner_text = case["ownerText"].as_str().unwrap_or_default();
        let media = strings(case.get("media"));
        let result = check(&case["arguments"], &case["evidence"], owner_text, &media);
        let expect = case["expect"].as_str().unwrap_or_default();
        match (expect, result) {
            ("ok", Ok(items)) => {
                let wanted = strings(case.get("needsConfirmation"));
                let flagged: Vec<String> = items.iter().filter(|item| item.needs_confirmation).map(|item| item.field.clone()).collect();
                assert_eq!(flagged, wanted, "{id}: needs confirmation");
            }
            ("required", Err(EvidenceError::Required(fields))) => assert_eq!(fields, strings(case.get("fields")), "{id}: fields"),
            ("invalid", Err(EvidenceError::Invalid(field))) => assert_eq!(Some(field.as_str()), case["field"].as_str(), "{id}: field"),
            ("source_not_allowed", Err(EvidenceError::SourceNotAllowed(field))) => assert_eq!(Some(field.as_str()), case["field"].as_str(), "{id}: field"),
            ("ungrounded", Err(EvidenceError::Ungrounded(field))) => assert_eq!(Some(field.as_str()), case["field"].as_str(), "{id}: field"),
            (_, other) => panic!("{id}: expected {expect}, got {other:?}"),
        }
    }
}
