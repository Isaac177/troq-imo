use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::FromRow;

use super::types::{OwnRulesView, RuleFields};
use crate::catalog::messages::CATEGORY_INVALID_FIELD;
use crate::catalog::schema::chain::ChainRow;

pub const COLUMNS: &str = "id, parent_id, slug, level, path, position, icon, status, listing_types, price_models, \
    price_periods, expiry_days, photos_min, photos_max, moderation_level, contact_mode, seller_types, allows_wanted, \
    vertical_modules, version";

pub const RULE_FIELD_NAMES: &[&str] = &[
    "listingTypes", "priceModels", "pricePeriods", "expiryDays", "photosMin", "photosMax", "moderationLevel",
    "contactMode", "sellerTypes", "allowsWanted", "verticalModules",
];

#[derive(Debug, Clone, FromRow)]
pub struct CategoryRow {
    pub id: String,
    pub parent_id: Option<String>,
    pub slug: String,
    pub level: i16,
    pub path: String,
    pub position: i32,
    pub icon: String,
    pub status: String,
    pub listing_types: Option<Vec<String>>,
    pub price_models: Option<Vec<String>>,
    pub price_periods: Option<Vec<String>>,
    pub expiry_days: Option<i32>,
    pub photos_min: Option<i32>,
    pub photos_max: Option<i32>,
    pub moderation_level: Option<String>,
    pub contact_mode: Option<String>,
    pub seller_types: Option<Vec<String>>,
    pub allows_wanted: Option<bool>,
    pub vertical_modules: Option<Vec<String>>,
    pub version: i32,
}

impl CategoryRow {
    pub fn chain_row(&self) -> ChainRow {
        ChainRow {
            id: self.id.clone(),
            slug: self.slug.clone(),
            path: self.path.clone(),
            level: self.level,
            icon: self.icon.clone(),
            status: self.status.clone(),
            listing_types: self.listing_types.clone(),
            price_models: self.price_models.clone(),
            price_periods: self.price_periods.clone(),
            expiry_days: self.expiry_days,
            photos_min: self.photos_min,
            photos_max: self.photos_max,
            moderation_level: self.moderation_level.clone(),
            contact_mode: self.contact_mode.clone(),
            seller_types: self.seller_types.clone(),
            allows_wanted: self.allows_wanted,
            vertical_modules: self.vertical_modules.clone(),
        }
    }

    pub fn apply(&mut self, fields: &RuleFields) {
        fn set<T: Clone>(target: &mut Option<T>, value: &Option<T>) {
            if value.is_some() {
                target.clone_from(value);
            }
        }
        set(&mut self.listing_types, &fields.listing_types);
        set(&mut self.price_models, &fields.price_models);
        set(&mut self.price_periods, &fields.price_periods);
        set(&mut self.expiry_days, &fields.expiry_days);
        set(&mut self.photos_min, &fields.photos_min);
        set(&mut self.photos_max, &fields.photos_max);
        set(&mut self.moderation_level, &fields.moderation_level);
        set(&mut self.contact_mode, &fields.contact_mode);
        set(&mut self.seller_types, &fields.seller_types);
        set(&mut self.allows_wanted, &fields.allows_wanted);
        set(&mut self.vertical_modules, &fields.vertical_modules);
    }

    pub fn inherit(&mut self, names: &[String]) -> Result<()> {
        for name in names {
            if self.parent_id.is_none() || !RULE_FIELD_NAMES.contains(&name.as_str()) {
                return Err(Error::bad_request(CATEGORY_INVALID_FIELD).with_params(json!({ "field": "inherit" })));
            }
            match name.as_str() {
                "listingTypes" => self.listing_types = None,
                "priceModels" => self.price_models = None,
                "pricePeriods" => self.price_periods = None,
                "expiryDays" => self.expiry_days = None,
                "photosMin" => self.photos_min = None,
                "photosMax" => self.photos_max = None,
                "moderationLevel" => self.moderation_level = None,
                "contactMode" => self.contact_mode = None,
                "sellerTypes" => self.seller_types = None,
                "allowsWanted" => self.allows_wanted = None,
                _ => self.vertical_modules = None,
            }
        }
        Ok(())
    }

    pub fn own_rules(&self) -> OwnRulesView {
        OwnRulesView {
            listing_types: self.listing_types.clone(),
            price_models: self.price_models.clone(),
            price_periods: self.price_periods.clone(),
            expiry_days: self.expiry_days,
            photos_min: self.photos_min,
            photos_max: self.photos_max,
            moderation_level: self.moderation_level.clone(),
            contact_mode: self.contact_mode.clone(),
            seller_types: self.seller_types.clone(),
            allows_wanted: self.allows_wanted,
            vertical_modules: self.vertical_modules.clone(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn child() -> CategoryRow {
        CategoryRow {
            id: "cat-a-b".into(),
            parent_id: Some("cat-a".into()),
            slug: "b".into(),
            level: 2,
            path: "a/b".into(),
            position: 10,
            icon: "Tag".into(),
            status: "ACTIVE".into(),
            listing_types: None,
            price_models: None,
            price_periods: None,
            expiry_days: Some(20),
            photos_min: None,
            photos_max: None,
            moderation_level: None,
            contact_mode: None,
            seller_types: None,
            allows_wanted: None,
            vertical_modules: None,
            version: 1,
        }
    }

    #[test]
    fn apply_sets_only_given_fields() {
        let mut row = child();
        row.apply(&RuleFields { photos_min: Some(2), listing_types: Some(vec!["SELL".into()]), ..RuleFields::default() });
        assert_eq!(row.photos_min, Some(2));
        assert_eq!(row.listing_types, Some(vec!["SELL".to_string()]));
        assert_eq!(row.expiry_days, Some(20));
    }

    #[test]
    fn inherit_clears_fields_on_children_and_rejects_unknown_names_and_roots() {
        let mut row = child();
        row.inherit(&["expiryDays".to_string()]).unwrap();
        assert_eq!(row.expiry_days, None);
        assert!(row.inherit(&["nonsense".to_string()]).is_err());
        let mut root = child();
        root.parent_id = None;
        assert!(root.inherit(&["expiryDays".to_string()]).is_err());
    }
}
