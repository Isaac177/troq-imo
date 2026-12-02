use kernel::error::Result;

use super::types::CreatePropertyInput;
use crate::properties::property_types::field_rules::validate_values;
use crate::properties::property_types::types::PropertyTypeFields;
use crate::properties::validation::{
    amenity_codes, bounded, choice, coordinates, email, phone, required_text, timezone,
    MAX_ADDRESS_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_HOUSE_RULES_LENGTH, MAX_NAME_LENGTH,
    MAX_NEIGHBORHOOD_LENGTH,
};

const ASSET_CATEGORIES: &[&str] = &["cat-travel-stays", "cat-real-estate"];

#[derive(Debug, Clone, PartialEq)]
pub struct ValidatedProperty {
    pub owner_id: String,
    pub category_id: String,
    pub timezone: String,
    pub name_en: String,
    pub name_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub neighborhood: String,
    pub amenities: Vec<String>,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub guest_contact_phone: String,
    pub guest_contact_email: String,
    pub address_line: String,
    pub coordinates: Option<(f64, f64)>,
    pub fields: PropertyTypeFields,
    pub idempotency_key: Option<String>,
}

pub fn validate_create(input: CreatePropertyInput) -> Result<ValidatedProperty> {
    let fields = validate_values(
        PropertyTypeFields {
            property_type: input.property_type,
            area_sqm: input.area_sqm,
            plot_area_sqm: input.plot_area_sqm,
            bedrooms: input.bedrooms,
            bathrooms: input.bathrooms,
            rooms: input.rooms,
            document_type: input.document_type,
            furnished_state: input.furnished_state,
            parking_spaces: input.parking_spaces,
            floor_number: input.floor_number,
            total_floors: input.total_floors,
            year_built: input.year_built,
            building_condition: input.building_condition,
            water_supply: input.water_supply,
            electricity_supply: input.electricity_supply,
            has_guard: input.has_guard,
            has_fence: input.has_fence,
            has_camera: input.has_camera,
            fenced_plot: input.fenced_plot,
            road_access: input.road_access,
            distance_to_main_road_m: input.distance_to_main_road_m,
            available_from: input.available_from,
            deposit_months: input.deposit_months,
            minimum_lease_months: input.minimum_lease_months,
        },
        &[],
    )?;
    let category_id = choice("categoryId", input.category_id.clone(), ASSET_CATEGORIES)?
        .unwrap_or_else(|| ASSET_CATEGORIES[0].to_string());
    Ok(ValidatedProperty {
        category_id,
        owner_id: required_text("ownerId", &input.owner_id, 64)?,
        timezone: timezone(&input.timezone)?,
        name_en: required_text("nameEn", &input.name_en, MAX_NAME_LENGTH)?,
        name_fr: required_text("nameFr", &input.name_fr, MAX_NAME_LENGTH)?,
        description_en: bounded(
            "descriptionEn",
            &input.description_en,
            MAX_DESCRIPTION_LENGTH,
        )?,
        description_fr: bounded(
            "descriptionFr",
            &input.description_fr,
            MAX_DESCRIPTION_LENGTH,
        )?,
        neighborhood: bounded("neighborhood", &input.neighborhood, MAX_NEIGHBORHOOD_LENGTH)?,
        amenities: amenity_codes(input.amenities)?,
        house_rules_en: bounded(
            "houseRulesEn",
            &input.house_rules_en,
            MAX_HOUSE_RULES_LENGTH,
        )?,
        house_rules_fr: bounded(
            "houseRulesFr",
            &input.house_rules_fr,
            MAX_HOUSE_RULES_LENGTH,
        )?,
        pets_policy: choice(
            "petsPolicy",
            input.pets_policy,
            &["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"],
        )?,
        smoking_policy: choice(
            "smokingPolicy",
            input.smoking_policy,
            &["NOT_ALLOWED", "ALLOWED"],
        )?,
        guest_contact_phone: phone(&input.guest_contact_phone)?,
        guest_contact_email: email(&input.guest_contact_email)?,
        address_line: bounded("addressLine", &input.address_line, MAX_ADDRESS_LENGTH)?,
        coordinates: coordinates(input.latitude, input.longitude)?,
        fields,
        idempotency_key: crate::properties::validation::optional_text(
            "idempotencyKey",
            input.idempotency_key,
            128,
        )?,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input() -> CreatePropertyInput {
        CreatePropertyInput {
            owner_id: " seed-owner-goma-lake ".into(),
            timezone: "Africa/Lubumbashi".into(),
            name_en: " Goma House ".into(),
            name_fr: "Maison Goma".into(),
            description_en: String::new(),
            description_fr: String::new(),
            neighborhood: "Lakeshore".into(),
            amenities: vec!["WIFI".into()],
            house_rules_en: String::new(),
            house_rules_fr: String::new(),
            pets_policy: None,
            smoking_policy: None,
            guest_contact_phone: "+243 800 000 001".into(),
            guest_contact_email: "owner@example.com".into(),
            address_line: "Avenue du Lac".into(),
            latitude: Some(-1.67),
            longitude: Some(29.23),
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
            idempotency_key: Some("  ".into()),
            category_id: None,
        }
    }

    #[test]
    fn trims_and_accepts_valid_input() {
        let validated = validate_create(input()).unwrap();
        assert_eq!(validated.owner_id, "seed-owner-goma-lake");
        assert_eq!(validated.name_en, "Goma House");
        assert_eq!(validated.idempotency_key, None);
    }

    #[test]
    fn rejects_unknown_timezone_half_coordinates_and_blank_names() {
        let mut bad = input();
        bad.timezone = "Europe/Paris".into();
        assert!(validate_create(bad).is_err());
        let mut half = input();
        half.longitude = None;
        assert!(validate_create(half).is_err());
        let mut blank = input();
        blank.name_fr = "   ".into();
        assert!(validate_create(blank).is_err());
    }
}
