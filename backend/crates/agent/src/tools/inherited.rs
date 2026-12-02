use domain::announcements::OfferOwnerView;

use crate::evidence::CheckedEvidence;

fn entry(field: &str, value: String) -> CheckedEvidence {
    CheckedEvidence {
        field: field.to_string(),
        value,
        source: "existing_record".to_string(),
        detail: "Copied from the property record when the post was created".to_string(),
        media_ids: Vec::new(),
        confidence: None,
        needs_confirmation: false,
    }
}

pub fn inherited_evidence(view: &OfferOwnerView, written: &[CheckedEvidence]) -> Vec<CheckedEvidence> {
    if view.property_id.is_none() {
        return Vec::new();
    }
    let legacy = domain::announcements::legacy_view(view);
    let candidates: [(&str, Option<String>); 6] = ["areaSqm", "plotAreaSqm", "bedrooms", "bathrooms", "rooms", "documentType"].map(|field| {
        let value = legacy.get(field).map(|value| match value.as_str() {
            Some(text) => text.to_string(),
            None => value.to_string(),
        });
        (field, value.filter(|value| !value.trim().is_empty()))
    });
    candidates
        .into_iter()
        .filter_map(|(field, value)| value.map(|value| (field, value)))
        .filter(|(field, _)| !written.iter().any(|item| item.field == *field))
        .map(|(field, value)| entry(field, value))
        .collect()
}
