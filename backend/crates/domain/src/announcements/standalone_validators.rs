use kernel::error::{Error, Result};

use super::features::{StandaloneFeatures, StandalonePatch};
use super::messages::OFFER_PROPERTY_TYPE_REQUIRED;
use super::offer_inputs::{CreateOfferInput, UpdateOfferInput};
use crate::properties::validation::{
    amenity_codes, bounded, choice, coordinates, MAX_ADDRESS_LENGTH, MAX_HOUSE_RULES_LENGTH,
    MAX_NEIGHBORHOOD_LENGTH,
};

const PETS_POLICIES: [&str; 3] = ["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"];
const SMOKING_POLICIES: [&str; 2] = ["NOT_ALLOWED", "ALLOWED"];

fn required_property_type(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return Err(Error::bad_request(OFFER_PROPERTY_TYPE_REQUIRED));
    }
    Ok(trimmed.to_string())
}

pub fn create_has_features(input: &CreateOfferInput) -> bool {
    input.property_type.as_deref().is_some_and(|value| !value.trim().is_empty())
        || !input.neighborhood.trim().is_empty()
        || !input.address_line.trim().is_empty()
        || input.latitude.is_some()
        || input.longitude.is_some()
        || !input.amenities.is_empty()
        || !input.house_rules_en.trim().is_empty()
        || !input.house_rules_fr.trim().is_empty()
        || input.pets_policy.is_some()
        || input.smoking_policy.is_some()
}

pub fn create(input: &CreateOfferInput) -> Result<StandaloneFeatures> {
    let property_type = input
        .property_type
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string);
    let neighborhood = bounded("neighborhood", &input.neighborhood, MAX_NEIGHBORHOOD_LENGTH)?;
    Ok(StandaloneFeatures {
        property_type,
        neighborhood,
        address_line: bounded("addressLine", &input.address_line, MAX_ADDRESS_LENGTH)?,
        coordinates: coordinates(input.latitude, input.longitude)?,
        amenities: amenity_codes(input.amenities.clone())?,
        house_rules_en: bounded("houseRulesEn", &input.house_rules_en, MAX_HOUSE_RULES_LENGTH)?,
        house_rules_fr: bounded("houseRulesFr", &input.house_rules_fr, MAX_HOUSE_RULES_LENGTH)?,
        pets_policy: choice("petsPolicy", input.pets_policy.clone(), &PETS_POLICIES)?,
        smoking_policy: choice("smokingPolicy", input.smoking_policy.clone(), &SMOKING_POLICIES)?,
    })
}

pub fn patch(input: &UpdateOfferInput) -> Result<StandalonePatch> {
    Ok(StandalonePatch {
        property_type: input
            .property_type
            .as_deref()
            .map(required_property_type)
            .transpose()?,
        neighborhood: input
            .neighborhood
            .as_deref()
            .map(|value| bounded("neighborhood", value, MAX_NEIGHBORHOOD_LENGTH))
            .transpose()?,
        address_line: input
            .address_line
            .as_deref()
            .map(|value| bounded("addressLine", value, MAX_ADDRESS_LENGTH))
            .transpose()?,
        coordinates: coordinates(input.latitude, input.longitude)?,
        amenities: input.amenities.clone().map(amenity_codes).transpose()?,
        house_rules_en: input
            .house_rules_en
            .as_deref()
            .map(|value| bounded("houseRulesEn", value, MAX_HOUSE_RULES_LENGTH))
            .transpose()?,
        house_rules_fr: input
            .house_rules_fr
            .as_deref()
            .map(|value| bounded("houseRulesFr", value, MAX_HOUSE_RULES_LENGTH))
            .transpose()?,
        pets_policy: input
            .pets_policy
            .clone()
            .map(|value| choice("petsPolicy", Some(value), &PETS_POLICIES))
            .transpose()?,
        smoking_policy: input
            .smoking_policy
            .clone()
            .map(|value| choice("smokingPolicy", Some(value), &SMOKING_POLICIES))
            .transpose()?,
    })
}
