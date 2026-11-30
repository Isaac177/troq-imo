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
    let candidates: [(&str, Option<String>); 6] = [
        ("areaSqm", view.effective_area_sqm.map(|value| value.to_string())),
        ("plotAreaSqm", view.effective_plot_area_sqm.map(|value| value.to_string())),
        ("bedrooms", view.effective_bedrooms.map(|value| value.to_string())),
        ("bathrooms", view.effective_bathrooms.map(|value| value.to_string())),
        ("rooms", view.effective_rooms.map(|value| value.to_string())),
        ("documentType", view.effective_document_type.clone().filter(|value| !value.trim().is_empty())),
    ];
    candidates
        .into_iter()
        .filter_map(|(field, value)| value.map(|value| (field, value)))
        .filter(|(field, _)| !written.iter().any(|item| item.field == *field))
        .map(|(field, value)| entry(field, value))
        .collect()
}
