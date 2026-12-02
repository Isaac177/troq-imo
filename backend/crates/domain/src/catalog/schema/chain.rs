use kernel::error::{Error, Result};
use sqlx::FromRow;

use super::types::CategoryRules;

#[derive(Debug, Clone, FromRow)]
pub struct ChainRow {
    pub id: String,
    pub slug: String,
    pub path: String,
    pub level: i16,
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
}

fn nearest<T: Clone>(chain: &[ChainRow], pick: impl Fn(&ChainRow) -> Option<T>) -> Option<T> {
    chain.iter().rev().find_map(pick)
}

pub fn effective_rules(chain: &[ChainRow]) -> Result<CategoryRules> {
    let missing = || Error::internal("category chain has no root rules");
    let photos_min = nearest(chain, |row| row.photos_min).ok_or_else(missing)?;
    let photos_max = nearest(chain, |row| row.photos_max).ok_or_else(missing)?;
    Ok(CategoryRules {
        listing_types: nearest(chain, |row| row.listing_types.clone()).ok_or_else(missing)?,
        price_models: nearest(chain, |row| row.price_models.clone()).ok_or_else(missing)?,
        price_periods: nearest(chain, |row| row.price_periods.clone()).ok_or_else(missing)?,
        expiry_days: nearest(chain, |row| row.expiry_days).ok_or_else(missing)?,
        photos_min: photos_min.min(photos_max),
        photos_max,
        moderation_level: nearest(chain, |row| row.moderation_level.clone()).ok_or_else(missing)?,
        contact_mode: nearest(chain, |row| row.contact_mode.clone()).ok_or_else(missing)?,
        seller_types: nearest(chain, |row| row.seller_types.clone()).ok_or_else(missing)?,
        allows_wanted: nearest(chain, |row| row.allows_wanted).ok_or_else(missing)?,
        vertical_modules: nearest(chain, |row| row.vertical_modules.clone()).ok_or_else(missing)?,
    })
}

pub fn all_active(chain: &[ChainRow]) -> bool {
    chain.iter().all(|row| row.status == "ACTIVE")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn root() -> ChainRow {
        ChainRow {
            id: "cat-a".into(),
            slug: "a".into(),
            path: "a".into(),
            level: 1,
            icon: "Tag".into(),
            status: "ACTIVE".into(),
            listing_types: Some(vec!["SELL".into()]),
            price_models: Some(vec!["FIXED".into(), "NEGOTIABLE".into()]),
            price_periods: Some(vec!["ONE_TIME".into()]),
            expiry_days: Some(30),
            photos_min: Some(1),
            photos_max: Some(10),
            moderation_level: Some("STANDARD".into()),
            contact_mode: Some("REVEAL".into()),
            seller_types: Some(vec!["INDIVIDUAL".into(), "BUSINESS".into()]),
            allows_wanted: Some(true),
            vertical_modules: Some(vec![]),
        }
    }

    fn child(photos_min: Option<i32>, listing: Option<Vec<String>>) -> ChainRow {
        ChainRow {
            id: "cat-a-b".into(),
            slug: "b".into(),
            path: "a/b".into(),
            level: 2,
            icon: "Tag".into(),
            status: "ACTIVE".into(),
            listing_types: listing,
            price_models: None,
            price_periods: None,
            expiry_days: None,
            photos_min,
            photos_max: None,
            moderation_level: None,
            contact_mode: None,
            seller_types: None,
            allows_wanted: Some(false),
            vertical_modules: None,
        }
    }

    #[test]
    fn root_values_apply_when_children_inherit() {
        let rules = effective_rules(&[root(), child(None, None)]).unwrap();
        assert_eq!(rules.listing_types, vec!["SELL".to_string()]);
        assert_eq!(rules.expiry_days, 30);
        assert_eq!((rules.photos_min, rules.photos_max), (1, 10));
    }

    #[test]
    fn nearest_non_null_value_wins() {
        let rules = effective_rules(&[root(), child(Some(3), Some(vec!["RENT_LONG".into()]))]).unwrap();
        assert_eq!(rules.listing_types, vec!["RENT_LONG".to_string()]);
        assert_eq!(rules.photos_min, 3);
        assert!(!rules.allows_wanted);
    }

    #[test]
    fn minimum_photos_never_exceeds_the_maximum() {
        let rules = effective_rules(&[root(), child(Some(20), None)]).unwrap();
        assert_eq!(rules.photos_min, 10);
    }

    #[test]
    fn a_chain_without_root_rules_is_an_internal_error() {
        assert!(effective_rules(&[child(None, None)]).is_err());
        assert!(effective_rules(&[]).is_err());
    }

    #[test]
    fn hidden_or_retired_ancestors_make_the_chain_inactive() {
        let mut hidden = root();
        hidden.status = "HIDDEN".into();
        assert!(all_active(&[root(), child(None, None)]));
        assert!(!all_active(&[hidden, child(None, None)]));
    }
}
