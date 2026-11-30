use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::ids::new_id;
use kernel::paging::PageRequest;
use kernel::permissions::names::{self, USERS_MANAGE};
use serde_json::json;
use sqlx::PgPool;

use super::queries;
use super::types::*;
use crate::identity::messages::{PERMISSION_ESCALATION, PERMISSION_INVALID, USER_NOT_FOUND, USER_SELF_CHANGE};

fn like_pattern(value: Option<&str>) -> Option<String> {
    value.map(str::trim).filter(|text| !text.is_empty()).map(|text| format!("%{}%", text.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_")))
}

fn grantable(actor: &Actor) -> Vec<String> {
    names::ALL.iter().filter(|permission| actor.require_platform(permission).is_ok()).map(|permission| (*permission).to_string()).collect()
}

pub async fn list(pool: &PgPool, actor: &Actor, query: AdminUserListQuery) -> Result<AdminUserList> {
    actor.require_platform(USERS_MANAGE)?;
    let role = query.role.as_deref().unwrap_or(ROLE_ALL);
    if !ROLES.contains(&role) {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    let page = PageRequest { page: query.page.unwrap_or(1), page_size: query.page_size.unwrap_or(10) }.validated()?;
    let search = like_pattern(query.search.as_deref());
    let city = actor.city.code();
    let (items, total) = queries::list(pool, city, search.as_deref(), role, page).await?;
    let counts = queries::counts(pool, city, search.as_deref()).await?;
    Ok(AdminUserList { items, total, page: page.page, page_size: page.page_size, counts })
}

pub async fn detail(pool: &PgPool, actor: &Actor, user_id: &str) -> Result<AdminUserDetail> {
    actor.require_platform(USERS_MANAGE)?;
    let user = queries::find(pool, actor.city.code(), user_id).await?.ok_or_else(|| Error::not_found(USER_NOT_FOUND))?;
    Ok(AdminUserDetail {
        owners: queries::owners(pool, user_id).await?,
        platform_permissions: queries::platform_permissions(pool, user_id).await?,
        overrides: queries::overrides(pool, user_id).await?,
        grantable: grantable(actor),
        user,
    })
}

pub async fn set_platform_permissions(pool: &PgPool, actor: &Actor, user_id: &str, input: SetPlatformPermissions) -> Result<AdminUserDetail> {
    actor.ensure_writable()?;
    actor.require_platform(USERS_MANAGE)?;
    if actor.user_id().as_str() == user_id {
        return Err(Error::forbidden(USER_SELF_CHANGE));
    }
    queries::find(pool, actor.city.code(), user_id).await?.ok_or_else(|| Error::not_found(USER_NOT_FOUND))?;
    let mut wanted: Vec<String> = Vec::new();
    for permission in &input.permissions {
        if !names::is_known(permission) {
            return Err(Error::bad_request(PERMISSION_INVALID));
        }
        if !wanted.contains(permission) {
            wanted.push(permission.clone());
        }
    }
    let current = queries::platform_permissions(pool, user_id).await?;
    let added: Vec<&String> = wanted.iter().filter(|permission| !current.contains(permission)).collect();
    let removed: Vec<&String> = current.iter().filter(|permission| !wanted.contains(permission)).collect();
    if added.iter().any(|permission| actor.require_platform(permission).is_err()) {
        return Err(Error::forbidden(PERMISSION_ESCALATION));
    }
    let mut tx = pool.begin().await?;
    for permission in &removed {
        sqlx::query("DELETE FROM identity_grants WHERE user_id = $1 AND scope_type = 'PLATFORM' AND permission = $2").bind(user_id).bind(permission.as_str()).execute(&mut *tx).await?;
    }
    for permission in &added {
        sqlx::query("INSERT INTO identity_grants (id, user_id, permission, scope_type) VALUES ($1, $2, $3, 'PLATFORM')").bind(new_id("grant")).bind(user_id).bind(permission.as_str()).execute(&mut *tx).await?;
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "identity.user.platform_permissions_set",
        resource_type: "user",
        resource_id: user_id,
        reason: None,
        change: json!({ "added": added, "removed": removed }),
    })
    .await?;
    tx.commit().await?;
    detail(pool, actor, user_id).await
}
