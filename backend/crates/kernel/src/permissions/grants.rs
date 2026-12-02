use serde::{Deserialize, Serialize};

use crate::ids::{CategoryId, OwnerId, PropertyId};

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Scope {
    Platform,
    Owner(OwnerId),
    Property(PropertyId),
    Category(CategoryId),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Grant {
    pub permission: String,
    pub scope: Scope,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GrantRow {
    pub permission: String,
    pub scope_type: String,
    #[serde(default)]
    pub scope_id: Option<String>,
}

impl Grant {
    pub fn platform(permission: &str) -> Self {
        Self {
            permission: permission.to_string(),
            scope: Scope::Platform,
        }
    }

    pub fn owner(permission: &str, owner_id: &str) -> Self {
        Self {
            permission: permission.to_string(),
            scope: Scope::Owner(OwnerId::new(owner_id)),
        }
    }

    pub fn property(permission: &str, property_id: &str) -> Self {
        Self {
            permission: permission.to_string(),
            scope: Scope::Property(PropertyId::new(property_id)),
        }
    }

    pub fn category(permission: &str, category_id: &str) -> Self {
        Self {
            permission: permission.to_string(),
            scope: Scope::Category(CategoryId::new(category_id)),
        }
    }

    pub fn from_row(row: GrantRow) -> Option<Self> {
        let scope = match (row.scope_type.as_str(), row.scope_id) {
            ("PLATFORM", _) => Scope::Platform,
            ("OWNER", Some(id)) => Scope::Owner(OwnerId::new(id)),
            ("PROPERTY", Some(id)) => Scope::Property(PropertyId::new(id)),
            ("CATEGORY", Some(id)) => Scope::Category(CategoryId::new(id)),
            _ => return None,
        };
        Some(Self {
            permission: row.permission,
            scope,
        })
    }

    pub fn covers(&self, owner_id: Option<&str>, property_id: Option<&str>) -> bool {
        self.covers_scoped(owner_id, property_id, &[])
    }

    pub fn covers_category(&self, category_path_ids: &[&str]) -> bool {
        self.covers_scoped(None, None, category_path_ids)
    }

    pub fn covers_scoped(
        &self,
        owner_id: Option<&str>,
        property_id: Option<&str>,
        category_path_ids: &[&str],
    ) -> bool {
        match &self.scope {
            Scope::Platform => true,
            Scope::Owner(scope) => owner_id == Some(scope.as_str()),
            Scope::Property(scope) => property_id == Some(scope.as_str()),
            Scope::Category(scope) => category_path_ids.contains(&scope.as_str()),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::permissions::names::PROPERTIES_READ;

    #[test]
    fn owner_grant_covers_only_its_own_owner() {
        let grant = Grant::owner(PROPERTIES_READ, "owner-a");
        assert!(grant.covers(Some("owner-a"), None));
        assert!(!grant.covers(Some("owner-b"), None));
        assert!(!grant.covers(None, None));
    }

    #[test]
    fn property_grant_covers_only_its_own_property() {
        let grant = Grant::property(PROPERTIES_READ, "prop-a");
        assert!(grant.covers(None, Some("prop-a")));
        assert!(!grant.covers(Some("owner-a"), Some("prop-b")));
    }

    #[test]
    fn platform_grant_covers_everything() {
        assert!(Grant::platform(PROPERTIES_READ).covers(None, None));
    }

    #[test]
    fn category_grant_covers_the_category_and_its_descendants() {
        let grant = Grant::category(PROPERTIES_READ, "cat-vehicles");
        assert!(grant.covers_category(&["cat-vehicles"]));
        assert!(grant.covers_category(&["cat-vehicles", "cat-vehicles-cars", "cat-vehicles-cars-cars-used"]));
        assert!(!grant.covers_category(&["cat-parts", "cat-parts-car-parts"]));
        assert!(!grant.covers_category(&[]));
        assert!(!grant.covers(Some("owner-a"), Some("prop-a")));
    }

    #[test]
    fn category_rows_parse_and_other_scopes_ignore_categories() {
        let row = GrantRow { permission: PROPERTIES_READ.into(), scope_type: "CATEGORY".into(), scope_id: Some("cat-jobs".into()) };
        assert_eq!(Grant::from_row(row), Some(Grant::category(PROPERTIES_READ, "cat-jobs")));
        assert!(!Grant::owner(PROPERTIES_READ, "owner-a").covers_category(&["owner-a"]));
        assert!(Grant::platform(PROPERTIES_READ).covers_category(&[]));
    }

    #[test]
    fn retired_or_incomplete_scopes_grant_nothing() {
        let retired = GrantRow {
            permission: PROPERTIES_READ.into(),
            scope_type: "OPERATOR".into(),
            scope_id: Some("owner-a".into()),
        };
        assert!(Grant::from_row(retired).is_none());
        let missing_id = GrantRow {
            permission: PROPERTIES_READ.into(),
            scope_type: "OWNER".into(),
            scope_id: None,
        };
        assert!(Grant::from_row(missing_id).is_none());
    }
}
