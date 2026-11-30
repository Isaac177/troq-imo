use kernel::error::{Error, Result};
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

use crate::properties::messages::{CHECK_IN_WINDOW_INVALID, REVISION_SNAPSHOT_UNREADABLE};
use crate::properties::property::types::PropertyView;
use crate::properties::property_types::field_rules::validate_values;
use crate::properties::property_types::types::PropertyTypeFields;
use crate::properties::validation::{
    self, MAX_ADDRESS_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_HOUSE_RULES_LENGTH, MAX_NAME_LENGTH,
    MAX_NEIGHBORHOOD_LENGTH,
};

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ListingContent {
    pub name_en: String,
    pub name_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub neighborhood: String,
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub check_in_from: Option<String>,
    pub check_in_until: Option<String>,
    pub check_out_by: Option<String>,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub guest_contact_phone: String,
    pub guest_contact_email: String,
    pub amenities: Vec<String>,
    #[serde(default)]
    pub property_type: Option<String>,
    #[serde(default)]
    pub area_sqm: Option<f64>,
    #[serde(default)]
    pub plot_area_sqm: Option<f64>,
    #[serde(default)]
    pub bedrooms: Option<i16>,
    #[serde(default)]
    pub bathrooms: Option<i16>,
    #[serde(default)]
    pub rooms: Option<i16>,
    #[serde(default)]
    pub document_type: Option<String>,
    #[serde(default)]
    pub furnished_state: Option<String>,
    #[serde(default)]
    pub parking_spaces: Option<i16>,
    #[serde(default)]
    pub floor_number: Option<i16>,
    #[serde(default)]
    pub total_floors: Option<i16>,
    #[serde(default)]
    pub year_built: Option<i16>,
    #[serde(default)]
    pub building_condition: Option<String>,
    #[serde(default)]
    pub water_supply: Option<String>,
    #[serde(default)]
    pub electricity_supply: Option<String>,
    #[serde(default)]
    pub has_guard: Option<bool>,
    #[serde(default)]
    pub has_fence: Option<bool>,
    #[serde(default)]
    pub has_camera: Option<bool>,
    #[serde(default)]
    pub fenced_plot: Option<bool>,
    #[serde(default)]
    pub road_access: Option<String>,
    #[serde(default)]
    pub distance_to_main_road_m: Option<i32>,
    #[serde(default)]
    pub available_from: Option<String>,
    #[serde(default)]
    pub deposit_months: Option<i16>,
    #[serde(default)]
    pub minimum_lease_months: Option<i16>,
}

impl ListingContent {
    pub fn validated(self) -> Result<Self> {
        let coordinates = validation::coordinates(self.latitude, self.longitude)?;
        let check_in_from = validation::clock("checkInFrom", self.check_in_from)?;
        let check_in_until = validation::clock("checkInUntil", self.check_in_until)?;
        if let (Some(from), Some(until)) = (&check_in_from, &check_in_until) {
            if until <= from {
                return Err(Error::bad_request(CHECK_IN_WINDOW_INVALID));
            }
        }
        let fields = validate_values(
            PropertyTypeFields {
                property_type: self.property_type,
                area_sqm: self.area_sqm,
                plot_area_sqm: self.plot_area_sqm,
                bedrooms: self.bedrooms,
                bathrooms: self.bathrooms,
                rooms: self.rooms,
                document_type: self.document_type,
                furnished_state: self.furnished_state,
                parking_spaces: self.parking_spaces,
                floor_number: self.floor_number,
                total_floors: self.total_floors,
                year_built: self.year_built,
                building_condition: self.building_condition,
                water_supply: self.water_supply,
                electricity_supply: self.electricity_supply,
                has_guard: self.has_guard,
                has_fence: self.has_fence,
                has_camera: self.has_camera,
                fenced_plot: self.fenced_plot,
                road_access: self.road_access,
                distance_to_main_road_m: self.distance_to_main_road_m,
                available_from: self.available_from,
                deposit_months: self.deposit_months,
                minimum_lease_months: self.minimum_lease_months,
            },
            &[],
        )?;
        Ok(Self {
            name_en: validation::required_text("nameEn", &self.name_en, MAX_NAME_LENGTH)?,
            name_fr: validation::required_text("nameFr", &self.name_fr, MAX_NAME_LENGTH)?,
            description_en: validation::bounded(
                "descriptionEn",
                &self.description_en,
                MAX_DESCRIPTION_LENGTH,
            )?,
            description_fr: validation::bounded(
                "descriptionFr",
                &self.description_fr,
                MAX_DESCRIPTION_LENGTH,
            )?,
            neighborhood: validation::bounded(
                "neighborhood",
                &self.neighborhood,
                MAX_NEIGHBORHOOD_LENGTH,
            )?,
            address_line: validation::bounded(
                "addressLine",
                &self.address_line,
                MAX_ADDRESS_LENGTH,
            )?,
            latitude: coordinates.map(|value| value.0),
            longitude: coordinates.map(|value| value.1),
            check_in_from,
            check_in_until,
            check_out_by: validation::clock("checkOutBy", self.check_out_by)?,
            house_rules_en: validation::bounded(
                "houseRulesEn",
                &self.house_rules_en,
                MAX_HOUSE_RULES_LENGTH,
            )?,
            house_rules_fr: validation::bounded(
                "houseRulesFr",
                &self.house_rules_fr,
                MAX_HOUSE_RULES_LENGTH,
            )?,
            pets_policy: validation::choice(
                "petsPolicy",
                self.pets_policy,
                &["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"],
            )?,
            smoking_policy: validation::choice(
                "smokingPolicy",
                self.smoking_policy,
                &["NOT_ALLOWED", "ALLOWED"],
            )?,
            guest_contact_phone: validation::phone(&self.guest_contact_phone)?,
            guest_contact_email: validation::email(&self.guest_contact_email)?,
            amenities: validation::amenity_codes(self.amenities)?,
            property_type: fields.property_type,
            area_sqm: fields.area_sqm,
            plot_area_sqm: fields.plot_area_sqm,
            bedrooms: fields.bedrooms,
            bathrooms: fields.bathrooms,
            rooms: fields.rooms,
            document_type: fields.document_type,
            furnished_state: fields.furnished_state,
            parking_spaces: fields.parking_spaces,
            floor_number: fields.floor_number,
            total_floors: fields.total_floors,
            year_built: fields.year_built,
            building_condition: fields.building_condition,
            water_supply: fields.water_supply,
            electricity_supply: fields.electricity_supply,
            has_guard: fields.has_guard,
            has_fence: fields.has_fence,
            has_camera: fields.has_camera,
            fenced_plot: fields.fenced_plot,
            road_access: fields.road_access,
            distance_to_main_road_m: fields.distance_to_main_road_m,
            available_from: fields.available_from,
            deposit_months: fields.deposit_months,
            minimum_lease_months: fields.minimum_lease_months,
        })
    }

    pub fn property_fields(&self) -> PropertyTypeFields {
        PropertyTypeFields {
            property_type: self.property_type.clone(),
            area_sqm: self.area_sqm,
            plot_area_sqm: self.plot_area_sqm,
            bedrooms: self.bedrooms,
            bathrooms: self.bathrooms,
            rooms: self.rooms,
            document_type: self.document_type.clone(),
            furnished_state: self.furnished_state.clone(),
            parking_spaces: self.parking_spaces,
            floor_number: self.floor_number,
            total_floors: self.total_floors,
            year_built: self.year_built,
            building_condition: self.building_condition.clone(),
            water_supply: self.water_supply.clone(),
            electricity_supply: self.electricity_supply.clone(),
            has_guard: self.has_guard,
            has_fence: self.has_fence,
            has_camera: self.has_camera,
            fenced_plot: self.fenced_plot,
            road_access: self.road_access.clone(),
            distance_to_main_road_m: self.distance_to_main_road_m,
            available_from: self.available_from.clone(),
            deposit_months: self.deposit_months,
            minimum_lease_months: self.minimum_lease_months,
        }
    }

    pub fn from_snapshot(snapshot: &serde_json::Value) -> Result<Self> {
        serde_json::from_value(snapshot.clone())
            .map_err(|_| Error::internal(REVISION_SNAPSHOT_UNREADABLE.as_str()))
    }

    pub fn from_property(property: &PropertyView) -> Result<Self> {
        let amenities = serde_json::from_value(property.amenities.clone())
            .map_err(|_| Error::internal(REVISION_SNAPSHOT_UNREADABLE.as_str()))?;
        Ok(Self {
            name_en: property.name_en.clone(),
            name_fr: property.name_fr.clone(),
            description_en: property.description_en.clone(),
            description_fr: property.description_fr.clone(),
            neighborhood: property.neighborhood.clone(),
            address_line: property.address_line.clone(),
            latitude: property.latitude,
            longitude: property.longitude,
            check_in_from: property.check_in_from.clone(),
            check_in_until: property.check_in_until.clone(),
            check_out_by: property.check_out_by.clone(),
            house_rules_en: property.house_rules_en.clone(),
            house_rules_fr: property.house_rules_fr.clone(),
            pets_policy: property.pets_policy.clone(),
            smoking_policy: property.smoking_policy.clone(),
            guest_contact_phone: property.guest_contact_phone.clone(),
            guest_contact_email: property.guest_contact_email.clone(),
            amenities,
            property_type: property.property_type.clone(),
            area_sqm: property.area_sqm,
            plot_area_sqm: property.plot_area_sqm,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            rooms: property.rooms,
            document_type: property.document_type.clone(),
            furnished_state: property.furnished_state.clone(),
            parking_spaces: property.parking_spaces,
            floor_number: property.floor_number,
            total_floors: property.total_floors,
            year_built: property.year_built,
            building_condition: property.building_condition.clone(),
            water_supply: property.water_supply.clone(),
            electricity_supply: property.electricity_supply.clone(),
            has_guard: property.has_guard,
            has_fence: property.has_fence,
            has_camera: property.has_camera,
            fenced_plot: property.fenced_plot,
            road_access: property.road_access.clone(),
            distance_to_main_road_m: property.distance_to_main_road_m,
            available_from: property.available_from.clone(),
            deposit_months: property.deposit_months,
            minimum_lease_months: property.minimum_lease_months,
        })
    }
}

#[cfg(test)]
mod content_tests;
