use futures::future::BoxFuture;
use kernel::auth::AccessDirectory;
use kernel::error::{codes, Error, Result};
use kernel::ids::{OwnerId, UserId};
use kernel::permissions::{Access, Grant, GrantRow};
use sqlx::PgPool;

use super::overrides::{apply_overrides, OverrideEffect, PermissionOverride};

#[derive(Clone)]
pub struct IdentityDirectory {
    pool: PgPool,
}

impl IdentityDirectory {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

impl AccessDirectory for IdentityDirectory {
    fn access_for<'a>(&'a self, user_id: &'a UserId) -> BoxFuture<'a, Result<Access>> {
        Box::pin(async move {
            let account: Option<(String, bool)> = sqlx::query_as(
                "SELECT home_city_id, platform_owner FROM identity_users WHERE id = $1 AND status = 'ACTIVE'",
            )
            .bind(user_id.as_str())
            .fetch_optional(&self.pool)
            .await?;
            let (auth_city, platform_owner) = account.ok_or_else(|| Error::unauthorized(codes::AUTH_REQUIRED))?;
            let memberships = sqlx::query_as::<_, (String, bool)>(
                "SELECT m.owner_id, m.is_primary FROM owner_members m JOIN owners h ON h.id = m.owner_id WHERE m.user_id = $1 AND m.status = 'ACTIVE' AND h.status = 'ACTIVE' ORDER BY m.owner_id",
            )
            .bind(user_id.as_str())
            .fetch_all(&self.pool)
            .await?;
            let owner_ids: Vec<OwnerId> = memberships.iter().map(|(owner_id, _)| OwnerId::new(owner_id)).collect();
            let rows = sqlx::query_as::<_, (String, String, Option<String>)>(
                "SELECT g.permission, g.scope_type, g.scope_id FROM identity_grants g WHERE g.user_id = $1 AND (g.expires_at IS NULL OR g.expires_at > now()) AND (
                    g.scope_type IN ('PLATFORM', 'CATEGORY')
                    OR (g.scope_type = 'OWNER' AND EXISTS (SELECT 1 FROM owner_members m JOIN owners h ON h.id = m.owner_id WHERE m.user_id = g.user_id AND m.owner_id = g.owner_id AND m.status = 'ACTIVE' AND h.status = 'ACTIVE'))
                    OR (g.scope_type = 'PROPERTY' AND EXISTS (
                        SELECT 1 FROM owner_members m
                        JOIN owners h ON h.id = m.owner_id
                        JOIN assets p ON p.id = g.scope_id AND p.\"operatorId\" = g.owner_id AND p.city_id = $2
                        WHERE m.user_id = g.user_id AND m.owner_id = g.owner_id AND m.status = 'ACTIVE' AND h.status = 'ACTIVE'))
                ) ORDER BY g.id",
            )
            .bind(user_id.as_str())
            .bind(&auth_city)
            .fetch_all(&self.pool)
            .await?;
            let mut grants: Vec<Grant> = rows
                .into_iter()
                .filter_map(|(permission, scope_type, scope_id)| {
                    if !kernel::permissions::names::is_known(&permission) {
                        return None;
                    }
                    Grant::from_row(GrantRow { permission, scope_type, scope_id })
                })
                .collect();
            for (owner_id, is_primary) in &memberships {
                if *is_primary {
                    for permission in super::presets::DELEGABLE {
                        let grant = Grant::owner(permission, owner_id);
                        if !grants.contains(&grant) {
                            grants.push(grant);
                        }
                    }
                }
            }
            let rows = sqlx::query_as::<_, (String, String, Option<String>, String)>(
                "SELECT o.permission, o.scope_type, o.scope_id, o.effect FROM identity_member_overrides o WHERE o.user_id = $1 AND o.scope_type <> 'PROPERTY' AND (o.scope_type IN ('PLATFORM', 'CATEGORY') OR EXISTS (SELECT 1 FROM owner_members m JOIN owners h ON h.id = m.owner_id WHERE m.user_id = o.user_id AND m.owner_id = o.owner_id AND m.status = 'ACTIVE' AND h.status = 'ACTIVE')) ORDER BY o.created_at, o.id",
            )
            .bind(user_id.as_str())
            .fetch_all(&self.pool)
            .await?;
            let overrides: Vec<PermissionOverride> = rows.into_iter().filter_map(|(permission, scope_type, scope_id, effect)| {
                if !kernel::permissions::names::is_known(&permission) {
                    return None;
                }
                let grant = Grant::from_row(GrantRow { permission, scope_type, scope_id })?;
                let effect = match effect.as_str() {
                    "ALLOW" => OverrideEffect::Allow,
                    "DENY" => OverrideEffect::Deny,
                    _ => return None,
                };
                Some(PermissionOverride { grant, effect })
            }).collect();
            apply_overrides(&mut grants, &overrides);
            if platform_owner {
                for permission in kernel::permissions::names::ALL {
                    let grant = Grant::platform(permission);
                    if !grants.contains(&grant) {
                        grants.push(grant);
                    }
                }
            }
            Ok(Access { grants, owner_ids, auth_city: Some(auth_city) })
        })
    }

    fn revoked_before<'a>(&'a self, user_id: &'a UserId) -> BoxFuture<'a, Result<Option<i64>>> {
        Box::pin(async move {
            let cutoff: Option<(Option<i64>,)> = sqlx::query_as(
                "SELECT revoked_before FROM identity_users WHERE id = $1 AND status = 'ACTIVE'",
            )
            .bind(user_id.as_str())
            .fetch_optional(&self.pool)
            .await?;
            cutoff.map(|row| row.0).ok_or_else(|| Error::unauthorized(codes::AUTH_REQUIRED))
        })
    }
}
