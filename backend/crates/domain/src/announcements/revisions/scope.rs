use serde_json::Value;

use super::view::OfferRevisionRow;
use crate::announcements::features::{StandaloneFeatures, StandalonePatch};
use crate::announcements::offer_inputs::UpdateOfferInput;
use crate::announcements::{standalone_validators, validators};
use kernel::error::Result;

#[derive(Debug, Clone)]
pub struct RevisionScope {
    pub offer_kind: String,
    pub features: StandaloneFeatures,
}

pub struct ScopeChange {
    pub offer_kind: Option<String>,
    pub features: StandalonePatch,
}

impl RevisionScope {
    pub fn from_row(row: &OfferRevisionRow) -> Self {
        Self {
            offer_kind: row.offer_kind.clone(),
            features: StandaloneFeatures {
                property_type: row.property_type.clone(),
                neighborhood: row.neighborhood.clone(),
                address_line: row.address_line.clone(),
                coordinates: row.latitude.zip(row.longitude),
                amenities: serde_json::from_value(row.amenities.clone()).unwrap_or_default(),
                house_rules_en: row.house_rules_en.clone(),
                house_rules_fr: row.house_rules_fr.clone(),
                pets_policy: row.pets_policy.clone(),
                smoking_policy: row.smoking_policy.clone(),
            },
        }
    }

    pub fn period(&self) -> &'static str {
        validators::period_for(&self.offer_kind)
    }

    pub fn amenities_json(&self) -> Value {
        self.features.amenities_json()
    }

    pub fn with_change(self, change: ScopeChange) -> Self {
        Self {
            offer_kind: change.offer_kind.unwrap_or(self.offer_kind),
            features: crate::announcements::features::merge(self.features, change.features),
        }
    }
}

pub fn parse_change(input: &UpdateOfferInput) -> Result<ScopeChange> {
    Ok(ScopeChange {
        offer_kind: input
            .offer_kind
            .as_deref()
            .map(validators::kind)
            .transpose()?
            .map(str::to_string),
        features: standalone_validators::patch(input)?,
    })
}
