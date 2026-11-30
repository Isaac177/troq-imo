use super::*;

use super::*;

fn content() -> ListingContent {
    ListingContent {
        name_en: " Lakeside Villa ".into(),
        name_fr: "Villa du Lac".into(),
        description_en: String::new(),
        description_fr: String::new(),
        neighborhood: "Lakeshore".into(),
        address_line: "Avenue du Lac".into(),
        latitude: Some(-1.6792),
        longitude: Some(29.2228),
        check_in_from: Some("9:05".into()),
        check_in_until: Some("20:00".into()),
        check_out_by: Some("11:00".into()),
        house_rules_en: String::new(),
        house_rules_fr: String::new(),
        pets_policy: Some("ALLOWED".into()),
        smoking_policy: None,
        guest_contact_phone: "+243 800 000 001".into(),
        guest_contact_email: "stays@example.com".into(),
        amenities: vec!["WIFI".into(), " WIFI ".into()],
        property_type: None,
        area_sqm: None,
        plot_area_sqm: None,
        bedrooms: None,
        bathrooms: None,
        rooms: None,
        document_type: None,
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
    }
}

#[test]
fn trims_content_and_normalizes_time_and_amenities() {
    let valid = content().validated().unwrap();
    assert_eq!(valid.name_en, "Lakeside Villa");
    assert_eq!(valid.check_in_from.as_deref(), Some("09:05"));
    assert_eq!(valid.amenities, vec!["WIFI"]);
}

#[test]
fn rejects_invalid_time_window_and_coordinates() {
    let mut invalid = content();
    invalid.check_in_until = Some("08:00".into());
    assert_eq!(
        invalid.validated().unwrap_err().code().as_str(),
        "CHECK_IN_WINDOW_INVALID"
    );
    let mut invalid = content();
    invalid.longitude = None;
    assert!(invalid.validated().is_err());
}
