pub struct SettingSpec {
    pub key: &'static str,
    pub group: &'static str,
    pub default: f64,
    pub min: f64,
    pub max: f64,
}

const fn spec(key: &'static str, group: &'static str, default: f64, min: f64, max: f64) -> SettingSpec {
    SettingSpec { key, group, default, min, max }
}

pub const SETTINGS: &[SettingSpec] = &[
    spec("weight_text", "weights", 4.0, 0.0, 50.0),
    spec("weight_similarity", "weights", 1.0, 0.0, 50.0),
    spec("weight_quality", "weights", 1.5, 0.0, 50.0),
    spec("weight_freshness", "weights", 1.0, 0.0, 50.0),
    spec("weight_promotion", "weights", 2.0, 0.0, 50.0),
    spec("weight_plan", "weights", 0.5, 0.0, 50.0),
    spec("weight_proximity", "weights", 1.0, 0.0, 50.0),
    spec("freshness_half_life_days", "weights", 14.0, 1.0, 365.0),
    spec("proximity_scale_km", "weights", 10.0, 0.1, 500.0),
    spec("promotion_top", "promotion", 1.0, 0.0, 1.0),
    spec("promotion_featured", "promotion", 0.8, 0.0, 1.0),
    spec("promotion_bump", "promotion", 0.5, 0.0, 1.0),
    spec("promotion_highlight", "promotion", 0.3, 0.0, 1.0),
    spec("promotion_urgent", "promotion", 0.3, 0.0, 1.0),
    spec("quality_photos_weight", "quality", 0.35, 0.0, 1.0),
    spec("quality_attributes_weight", "quality", 0.3, 0.0, 1.0),
    spec("quality_description_weight", "quality", 0.2, 0.0, 1.0),
    spec("quality_seller_weight", "quality", 0.15, 0.0, 1.0),
    spec("quality_photos_target", "quality", 6.0, 1.0, 50.0),
    spec("quality_description_target", "quality", 300.0, 1.0, 5000.0),
    spec("quality_seller_verified", "quality", 1.0, 0.0, 1.0),
    spec("quality_seller_business", "quality", 0.5, 0.0, 1.0),
];

pub fn find(key: &str) -> Option<&'static SettingSpec> {
    SETTINGS.iter().find(|item| item.key == key)
}

pub fn within(item: &SettingSpec, value: f64) -> bool {
    value.is_finite() && value >= item.min && value <= item.max
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keys_are_unique_and_defaults_are_in_range() {
        for (index, item) in SETTINGS.iter().enumerate() {
            assert!(within(item, item.default), "{}", item.key);
            assert!(SETTINGS.iter().skip(index + 1).all(|other| other.key != item.key));
        }
    }

    #[test]
    fn out_of_range_values_are_rejected() {
        let item = find("promotion_top").unwrap();
        assert!(!within(item, 1.5));
        assert!(!within(item, f64::NAN));
        assert!(find("missing").is_none());
    }
}
