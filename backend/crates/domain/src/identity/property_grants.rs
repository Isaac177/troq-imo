use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::outbox;
use kernel::permissions::names::HOSTS_TEAM;
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::PgPool;
use utoipa::ToSchema;

use super::messages::PERMISSION_INVALID;
use super::presets;

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyGrantView {
    pub user_id: String,
    pub property_id: String,
    pub permission: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetPropertyGrants {
    pub property_id: String,
    pub permissions: Vec<String>,
}

async fn ensure_manager(pool: &PgPool, actor: &Actor, host_id: &str) -> Result<()> {
    actor.ensure_writable()?;
    if !actor.access.is_member_of(host_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    actor.require_scoped(HOSTS_TEAM, Some(host_id), None)?;
    let active: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM hosts WHERE id = $1 AND city_id = $2 AND status = 'ACTIVE')")
        .bind(host_id)
        .bind(actor.city.code())
        .fetch_one(pool)
        .await?;
    if !active {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    Ok(())
}

async fn property_belongs(pool: &PgPool, host_id: &str, property_id: &str, city: kernel::City) -> Result<bool> {
    Ok(sqlx::query_scalar(
        r#"SELECT EXISTS (SELECT 1 FROM stay_properties WHERE id = $1 AND "operatorId" = $2 AND city_id = $3)"#,
    )
    .bind(property_id)
    .bind(host_id)
    .bind(city.code())
    .fetch_one(pool)
    .await?)
}

fn validate(permissions: &[String]) -> Result<Vec<String>> {
    let mut values: Vec<String> = Vec::new();
    for permission in permissions {
        if !presets::is_delegable(permission) {
            return Err(Error::bad_request(PERMISSION_INVALID).with_params(json!({ "permission": permission })));
        }
        if !values.contains(permission) {
            values.push(permission.clone());
        }
    }
    values.sort();
    Ok(values)
}

pub async fn list_property_grants(pool: &PgPool, actor: &Actor, host_id: &str) -> Result<Vec<PropertyGrantView>> {
    ensure_manager(pool, actor, host_id).await?;
    let rows = sqlx::query_as::<_, (String, String, String)>(
        r#"SELECT g.user_id, g.scope_id, g.permission
           FROM identity_grants g
           JOIN stay_properties p ON p.id = g.scope_id AND p."operatorId" = g.host_id AND p.city_id = $2
           JOIN host_members m ON m.host_id = g.host_id AND m.user_id = g.user_id AND m.status = 'ACTIVE'
           WHERE g.host_id = $1 AND g.scope_type = 'PROPERTY' AND (g.expires_at IS NULL OR g.expires_at > now())
           ORDER BY g.user_id, g.scope_id, g.permission"#,
    )
    .bind(host_id)
    .bind(actor.city.code())
    .fetch_all(pool)
    .await?;
    Ok(rows
        .into_iter()
        .filter_map(|(user_id, property_id, permission)| {
            Some(PropertyGrantView { user_id, property_id: property_id?, permission })
        })
        .collect())
}

pub async fn set_property_grants(pool: &PgPool, actor: &Actor, host_id: &str, user_id: &str, input: SetPropertyGrants) -> Result<Vec<PropertyGrantView>> {
    ensure_manager(pool, actor, host_id).await?;
    if !property_belongs(pool, host_id, input.property_id.trim(), actor.city).await? {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let permissions = validate(&input.permissions)?;
    for permission in &permissions {
        actor.require_scoped(permission, Some(host_id), Some(input.property_id.trim()))?;
    }
    let mut tx = pool.begin().await?;
    let owner = sqlx::query_scalar::<_, bool>(
        "SELECT m.is_owner FROM host_members m WHERE m.host_id = $1 AND m.user_id = $2 AND m.status = 'ACTIVE' FOR UPDATE",
    )
    .bind(host_id)
    .bind(user_id)
    .fetch_optional(&mut *tx)
    .await?;
    match owner {
        None => return Err(Error::not_found(codes::NOT_FOUND)),
        Some(true) => return Err(Error::conflict(super::messages::OWNER_PROTECTED)),
        Some(false) => {}
    }
    sqlx::query("DELETE FROM identity_grants WHERE user_id = $1 AND host_id = $2 AND scope_type = 'PROPERTY' AND scope_id = $3")
        .bind(user_id)
        .bind(host_id)
        .bind(input.property_id.trim())
        .execute(&mut *tx)
        .await?;
    for permission in &permissions {
        sqlx::query(
            "INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, host_id) VALUES ($1, $2, $3, 'PROPERTY', $4, $5)",
        )
        .bind(kernel::ids::new_id("grant"))
        .bind(user_id)
        .bind(permission)
        .bind(input.property_id.trim())
        .bind(host_id)
        .execute(&mut *tx)
        .await?;
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "identity.member.property_permissions_updated",
        resource_type: "host_member",
        resource_id: user_id,
        reason: None,
        change: json!({ "hostId": host_id, "propertyId": input.property_id.trim(), "permissions": permissions }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "host_member", user_id, "identity.member.property_permissions_updated", json!({ "hostId": host_id, "userId": user_id, "propertyId": input.property_id.trim() })).await?;
    tx.commit().await?;
    list_property_grants(pool, actor, host_id).await
}
