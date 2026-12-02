use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

use crate::properties::property::types::PropertyView;

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CompletenessIssue {
    pub key: String,
    pub section: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyCompleteness {
    pub percentage: i16,
    pub missing: Vec<CompletenessIssue>,
}

fn issue(missing: &mut Vec<CompletenessIssue>, key: &str, section: &str, present: bool) {
    if !present {
        missing.push(CompletenessIssue {
            key: key.to_string(),
            section: section.to_string(),
        });
    }
}

pub fn assess(view: &PropertyView) -> PropertyCompleteness {
    let mut missing = Vec::new();
    issue(
        &mut missing,
        "propertyType",
        "facts",
        view.property_type.is_some(),
    );
    issue(
        &mut missing,
        "areaOrPlot",
        "facts",
        view.area_sqm.is_some() || view.plot_area_sqm.is_some(),
    );
    issue(
        &mut missing,
        "documentType",
        "facts",
        view.document_type.is_some(),
    );
    issue(
        &mut missing,
        "neighborhood",
        "location",
        !view.neighborhood.trim().is_empty(),
    );
    issue(
        &mut missing,
        "addressLine",
        "location",
        !view.address_line.trim().is_empty(),
    );
    issue(
        &mut missing,
        "coordinates",
        "location",
        view.latitude.is_some() && view.longitude.is_some(),
    );
    let amenities = view
        .amenities
        .as_array()
        .map(|items| items.len())
        .unwrap_or(0);
    issue(&mut missing, "amenities", "amenities", amenities >= 3);
    issue(
        &mut missing,
        "descriptionEn",
        "descriptions",
        !view.description_en.trim().is_empty(),
    );
    issue(
        &mut missing,
        "descriptionFr",
        "descriptions",
        !view.description_fr.trim().is_empty(),
    );
    issue(&mut missing, "photos", "photos", view.photo_count > 0);
    issue(
        &mut missing,
        "guestContactPhone",
        "contact",
        !view.effective_guest_contact_phone.trim().is_empty(),
    );
    issue(
        &mut missing,
        "guestContactEmail",
        "contact",
        !view.effective_guest_contact_email.trim().is_empty(),
    );
    issue(
        &mut missing,
        "houseRules",
        "rules",
        !view.house_rules_en.trim().is_empty() || !view.house_rules_fr.trim().is_empty(),
    );
    issue(
        &mut missing,
        "petsPolicy",
        "rules",
        view.pets_policy.is_some(),
    );
    issue(
        &mut missing,
        "smokingPolicy",
        "rules",
        view.smoking_policy.is_some(),
    );
    let total = 15usize;
    let percentage = (((total - missing.len()) * 100) / total) as i16;
    PropertyCompleteness {
        percentage,
        missing,
    }
}

pub fn attach(view: &mut PropertyView) {
    view.completeness = assess(view);
}

#[cfg(test)]
mod tests {
    use super::*;

    fn base() -> PropertyView {
        PropertyView {
            id: "p1".into(),
            operator_id: "o1".into(),
            city: "GOMA".into(),
            category_id: "cat-travel-stays".into(),
            timezone: "Africa/Lubumbashi".into(),
            status: "DRAFT".into(),
            published_revision: 0,
            name_en: "House".into(),
            name_fr: "Maison".into(),
            description_en: "A house".into(),
            description_fr: "Une maison".into(),
            address_line: "Avenue".into(),
            latitude: Some(-1.67),
            longitude: Some(29.22),
            neighborhood: "Himbi".into(),
            check_in_from: None,
            check_in_until: None,
            check_out_by: None,
            house_rules_en: "No smoking".into(),
            house_rules_fr: String::new(),
            pets_policy: Some("NOT_ALLOWED".into()),
            smoking_policy: Some("NOT_ALLOWED".into()),
            guest_contact_phone: "+243800000001".into(),
            guest_contact_email: "owner@example.com".into(),
            effective_guest_contact_phone: "+243800000001".into(),
            effective_guest_contact_email: "owner@example.com".into(),
            amenities: serde_json::json!(["WIFI", "PARKING", "WATER"]),
            property_type: Some("HOUSE".into()),
            area_sqm: Some(120.0),
            plot_area_sqm: None,
            bedrooms: Some(3),
            bathrooms: Some(2),
            rooms: Some(5),
            document_type: Some("TITLE_DEED".into()),
            furnished_state: None,
            parking_spaces: None,
            floor_number: None,
            total_floors: None,
            year_built: None,
            building_condition: None,
            water_supply: None,
            electricity_supply: None,
            has_guard: None,
            has_fence: None,
            has_camera: None,
            fenced_plot: None,
            road_access: None,
            distance_to_main_road_m: None,
            available_from: None,
            deposit_months: None,
            minimum_lease_months: None,
            verification_status: "UNVERIFIED".into(),
            version: 1,
            created_at: chrono::Utc::now(),
            updated_at: chrono::Utc::now(),
            cover_media_id: None,
            cover_media_version: None,
            cover_media_mime: None,
            unit_type_count: 0,
            unit_count: 0,
            from_amount: None,
            photo_count: 2,
            open_reservations: 0,
            pending_requests: 0,
            record_seq: 0,
            record_number: String::new(),
            completeness: PropertyCompleteness::default(),
        }
    }

    #[test]
    fn complete_property_scores_full_marks() {
        assert_eq!(assess(&base()).percentage, 100);
    }

    #[test]
    fn missing_items_are_grouped_by_section() {
        let mut view = base();
        view.description_fr = String::new();
        view.neighborhood = String::new();
        view.photo_count = 0;
        let report = assess(&view);
        assert_eq!(report.percentage, 80);
        assert!(report
            .missing
            .iter()
            .any(|item| item.key == "neighborhood" && item.section == "location"));
        assert!(report
            .missing
            .iter()
            .any(|item| item.key == "photos" && item.section == "photos"));
    }
}
