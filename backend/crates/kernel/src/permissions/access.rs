use crate::error::codes::NOT_FOUND;
use crate::error::{Error, Result};
use crate::ids::OwnerId;

use super::grants::{Grant, Scope};

#[derive(Debug, Clone, Default)]
pub struct Access {
    pub grants: Vec<Grant>,
    pub owner_ids: Vec<OwnerId>,
    pub auth_city: Option<String>,
}

impl Access {
    pub fn require(&self, permission: &str) -> Result<()> {
        if self.grants.iter().any(|grant| grant.permission == permission) {
            Ok(())
        } else {
            Err(Error::permission_missing(permission))
        }
    }

    pub fn require_scoped(
        &self,
        permission: &str,
        owner_id: Option<&str>,
        property_id: Option<&str>,
    ) -> Result<()> {
        self.require_scoped_any(&[permission], owner_id, property_id)
            .map_err(|_| Error::permission_missing(permission))
    }

    pub fn require_scoped_any(
        &self,
        permissions: &[&str],
        owner_id: Option<&str>,
        property_id: Option<&str>,
    ) -> Result<()> {
        let allowed = self.grants.iter().any(|grant| {
            permissions.contains(&grant.permission.as_str()) && grant.covers(owner_id, property_id)
        });
        if allowed {
            Ok(())
        } else {
            Err(Error::forbidden(crate::error::codes::PERMISSION_MISSING))
        }
    }

    pub fn require_category(&self, permission: &str, category_path_ids: &[&str]) -> Result<()> {
        let allowed = self.grants.iter().any(|grant| {
            grant.permission == permission && grant.covers_category(category_path_ids)
        });
        if allowed {
            Ok(())
        } else {
            Err(Error::permission_missing(permission))
        }
    }

    pub fn scoped_categories(&self, permission: &str) -> (bool, Vec<String>) {
        let matching = || self.grants.iter().filter(|grant| grant.permission == permission);
        let platform = matching().any(|grant| grant.scope == Scope::Platform);
        let categories = matching()
            .filter_map(|grant| match &grant.scope {
                Scope::Category(id) => Some(id.as_str().to_string()),
                _ => None,
            })
            .collect();
        (platform, categories)
    }

    pub fn require_platform(&self, permission: &str) -> Result<()> {
        let allowed = self
            .grants
            .iter()
            .any(|grant| grant.permission == permission && grant.scope == Scope::Platform);
        if allowed {
            Ok(())
        } else {
            Err(Error::permission_missing(permission))
        }
    }

    pub fn is_member_of(&self, owner_id: &str) -> bool {
        self.owner_ids.iter().any(|id| id.as_str() == owner_id)
    }

    pub fn ensure_owner_scope(
        &self,
        permission: &str,
        owner_id: &str,
        property_id: &str,
    ) -> Result<()> {
        if !self.is_member_of(owner_id) {
            return Err(Error::not_found(NOT_FOUND));
        }
        self.require_scoped(permission, Some(owner_id), Some(property_id))
    }

    pub fn allows(&self, permission: &str, owner_id: &str, property_id: &str) -> bool {
        self.ensure_owner_scope(permission, owner_id, property_id).is_ok()
    }

    pub fn scoped_access(&self, permission: &str) -> (Vec<OwnerId>, Vec<String>) {
        let matching = || self.grants.iter().filter(|grant| grant.permission == permission);
        let platform = matching().any(|grant| grant.scope == Scope::Platform);
        let full = self
            .owner_ids
            .iter()
            .filter(|owner| {
                platform
                    || matching().any(|grant| matches!(&grant.scope, Scope::Owner(scope) if scope == *owner))
            })
            .cloned()
            .collect();
        let properties = matching()
            .filter_map(|grant| match &grant.scope {
                Scope::Property(id) => Some(id.as_str().to_string()),
                _ => None,
            })
            .collect();
        (full, properties)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::permissions::names::{PROPERTIES_READ, PROPERTIES_WRITE};

    fn access(grants: Vec<Grant>, owners: &[&str]) -> Access {
        Access {
            grants,
            owner_ids: owners.iter().map(|id| OwnerId::new(*id)).collect(),
            auth_city: None,
        }
    }

    #[test]
    fn require_accepts_any_scope_and_rejects_missing_permission() {
        let access = access(vec![Grant::owner(PROPERTIES_READ, "h1")], &["h1"]);
        assert!(access.require(PROPERTIES_READ).is_ok());
        assert_eq!(access.require(PROPERTIES_WRITE).unwrap_err().code().as_str(), "PERMISSION_MISSING");
    }

    #[test]
    fn non_member_owner_is_not_found_before_permissions_are_checked() {
        let access = access(vec![Grant::platform(PROPERTIES_READ)], &["h1"]);
        let error = access.ensure_owner_scope(PROPERTIES_READ, "h2", "p1").unwrap_err();
        assert_eq!(error.code().as_str(), "NOT_FOUND");
        assert!(access.ensure_owner_scope(PROPERTIES_READ, "h1", "p1").is_ok());
    }

    #[test]
    fn scoped_access_splits_full_owners_and_single_properties() {
        let access = access(
            vec![Grant::owner(PROPERTIES_READ, "h1"), Grant::property(PROPERTIES_READ, "p9")],
            &["h1", "h2"],
        );
        let (owners, properties) = access.scoped_access(PROPERTIES_READ);
        assert_eq!(owners, vec![OwnerId::new("h1")]);
        assert_eq!(properties, vec!["p9".to_string()]);
    }

    #[test]
    fn platform_grant_gives_full_access_to_every_member_owner() {
        let access = access(vec![Grant::platform(PROPERTIES_READ)], &["h1", "h2"]);
        assert_eq!(access.scoped_access(PROPERTIES_READ).0.len(), 2);
    }

    #[test]
    fn require_platform_ignores_owner_scoped_grants() {
        let access = access(vec![Grant::owner(PROPERTIES_READ, "h1")], &["h1"]);
        assert!(access.require_platform(PROPERTIES_READ).is_err());
    }

    #[test]
    fn category_grant_requires_an_ancestor_or_self_in_the_path() {
        let access = access(vec![Grant::category(PROPERTIES_WRITE, "cat-vehicles")], &[]);
        assert!(access.require_category(PROPERTIES_WRITE, &["cat-vehicles", "cat-vehicles-cars"]).is_ok());
        assert!(access.require_category(PROPERTIES_WRITE, &["cat-parts"]).is_err());
        assert!(access.require_category(PROPERTIES_READ, &["cat-vehicles"]).is_err());
        assert!(access.require_scoped(PROPERTIES_WRITE, Some("h1"), Some("p1")).is_err());
        assert!(access.require_platform(PROPERTIES_WRITE).is_err());
    }

    #[test]
    fn platform_grant_covers_every_category_and_scoped_categories_lists_ids() {
        let access = access(
            vec![Grant::platform(PROPERTIES_READ), Grant::category(PROPERTIES_WRITE, "cat-a"), Grant::category(PROPERTIES_WRITE, "cat-b")],
            &[],
        );
        assert!(access.require_category(PROPERTIES_READ, &["cat-z"]).is_ok());
        assert_eq!(access.scoped_categories(PROPERTIES_WRITE), (false, vec!["cat-a".to_string(), "cat-b".to_string()]));
        assert_eq!(access.scoped_categories(PROPERTIES_READ), (true, Vec::<String>::new()));
    }

    #[test]
    fn require_scoped_any_accepts_one_of_several() {
        let access = access(vec![Grant::property(PROPERTIES_WRITE, "p1")], &["h1"]);
        assert!(access.require_scoped_any(&[PROPERTIES_READ, PROPERTIES_WRITE], Some("h1"), Some("p1")).is_ok());
        assert!(access.require_scoped_any(&[PROPERTIES_READ], Some("h1"), Some("p1")).is_err());
    }
}
