use serde_json::Value;

#[derive(Debug, Clone, Default, PartialEq)]
pub struct StandaloneFeatures {
    pub property_type: Option<String>,
    pub neighborhood: String,
    pub address_line: String,
    pub coordinates: Option<(f64, f64)>,
    pub amenities: Vec<String>,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
}

impl StandaloneFeatures {
    pub fn amenities_json(&self) -> Value {
        Value::Array(self.amenities.iter().cloned().map(Value::String).collect())
    }

    pub fn latitude(&self) -> Option<f64> {
        self.coordinates.map(|(latitude, _)| latitude)
    }

    pub fn longitude(&self) -> Option<f64> {
        self.coordinates.map(|(_, longitude)| longitude)
    }
}

#[derive(Debug, Default, Clone)]
pub struct StandalonePatch {
    pub property_type: Option<String>,
    pub neighborhood: Option<String>,
    pub address_line: Option<String>,
    pub coordinates: Option<(f64, f64)>,
    pub amenities: Option<Vec<String>>,
    pub house_rules_en: Option<String>,
    pub house_rules_fr: Option<String>,
    pub pets_policy: Option<Option<String>>,
    pub smoking_policy: Option<Option<String>>,
}

impl StandalonePatch {
    pub fn is_empty(&self) -> bool {
        self.property_type.is_none()
            && self.neighborhood.is_none()
            && self.address_line.is_none()
            && self.coordinates.is_none()
            && self.amenities.is_none()
            && self.house_rules_en.is_none()
            && self.house_rules_fr.is_none()
            && self.pets_policy.is_none()
            && self.smoking_policy.is_none()
    }
}

pub fn merge(current: StandaloneFeatures, patch: StandalonePatch) -> StandaloneFeatures {
    StandaloneFeatures {
        property_type: patch.property_type.or(current.property_type),
        neighborhood: patch.neighborhood.unwrap_or(current.neighborhood),
        address_line: patch.address_line.unwrap_or(current.address_line),
        coordinates: patch.coordinates.or(current.coordinates),
        amenities: patch.amenities.unwrap_or(current.amenities),
        house_rules_en: patch.house_rules_en.unwrap_or(current.house_rules_en),
        house_rules_fr: patch.house_rules_fr.unwrap_or(current.house_rules_fr),
        pets_policy: patch.pets_policy.unwrap_or(current.pets_policy),
        smoking_policy: patch.smoking_policy.unwrap_or(current.smoking_policy),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn current() -> StandaloneFeatures {
        StandaloneFeatures {
            property_type: Some("HOUSE".into()),
            neighborhood: "Himbi".into(),
            address_line: "Avenue 1".into(),
            coordinates: Some((-1.67, 29.23)),
            amenities: vec!["WIFI".into()],
            house_rules_en: String::new(),
            house_rules_fr: String::new(),
            pets_policy: Some("ALLOWED".into()),
            smoking_policy: None,
        }
    }

    #[test]
    fn empty_patch_keeps_every_feature() {
        let merged = merge(current(), StandalonePatch::default());
        assert_eq!(merged, current());
    }

    #[test]
    fn patch_can_clear_a_policy_and_replace_amenities() {
        let patch = StandalonePatch {
            pets_policy: Some(None),
            amenities: Some(vec!["POOL".into()]),
            ..StandalonePatch::default()
        };
        let merged = merge(current(), patch);
        assert_eq!(merged.pets_policy, None);
        assert_eq!(merged.amenities, vec!["POOL".to_string()]);
        assert_eq!(merged.neighborhood, "Himbi");
    }
}
