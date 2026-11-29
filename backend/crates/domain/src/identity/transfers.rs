use chrono::{DateTime, Utc};
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::ids::new_id;
use kernel::outbox;
use kernel::permissions::names::OWNERS_TEAM;
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::PgPool;
use utoipa::ToSchema;

use super::messages::TRANSFER_STATE_INVALID;

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TransferView {
    pub id: String,
    pub owner_id: String,
    pub from_user_id: String,
    pub from_name: Option<String>,
    pub to_user_id: String,
    pub to_name: Option<String>,
    pub status: String,
    pub requested_at: DateTime<Utc>,
    pub expires_at: DateTime<Utc>,
    pub resolved_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateTransfer {
    pub to_user_id: String,
    pub expires_in_days: Option<i64>,
}

const COLUMNS: &str = r#"t.id, t.owner_id, t.from_user_id,
    NULLIF(trim(concat_ws(' ', f.first_name, f.last_name)), '') AS from_name,
    t.to_user_id, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS to_name,
    t.status, t.requested_at, t.expires_at, t.resolved_at"#;

const FROM: &str = r#" FROM owner_transfers t
    JOIN identity_users f ON f.id = t.from_user_id
    JOIN identity_users u ON u.id = t.to_user_id"#;

async fn owner_in_city(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1 AND city_id = $2 AND status = 'ACTIVE')")
        .bind(owner_id)
        .bind(actor.city.code())
        .fetch_one(pool)
        .await?)
}

async fn current_owner(pool: &PgPool, owner_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT user_id FROM owner_members WHERE owner_id = $1 AND is_primary AND status = 'ACTIVE'")
        .bind(owner_id)
        .fetch_optional(pool)
        .await?)
}

async fn person_name(pool: &PgPool, user_id: &str) -> Result<String> {
    let name: Option<String> = sqlx::query_scalar(
        "SELECT NULLIF(trim(concat_ws(' ', first_name, last_name)), '') FROM identity_users WHERE id = $1",
    )
    .bind(user_id)
    .fetch_optional(pool)
    .await?
    .flatten();
    Ok(name.unwrap_or_else(|| "A team member".to_string()))
}

async fn owner_name(pool: &PgPool, owner_id: &str) -> Result<String> {
    let name: Option<String> = sqlx::query_scalar("SELECT display_name FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(pool)
        .await?;
    Ok(name.unwrap_or_else(|| "the owner".to_string()))
}

pub async fn list(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<Vec<TransferView>> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    if !owner_in_city(pool, actor, owner_id).await? {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let sql = format!(r#"SELECT {COLUMNS}{FROM} WHERE t.owner_id = $1 ORDER BY t.requested_at DESC, t.id"#);
    Ok(sqlx::query_as::<_, TransferView>(&sql).bind(owner_id).fetch_all(pool).await?)
}

pub async fn create(pool: &PgPool, actor: &Actor, owner_id: &str, input: CreateTransfer) -> Result<TransferView> {
    actor.require_scoped(OWNERS_TEAM, Some(owner_id), None)?;
    if !owner_in_city(pool, actor, owner_id).await? {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let owner = current_owner(pool, owner_id).await?;
    if owner.as_deref() != Some(actor.user_id().as_str()) {
        return Err(Error::forbidden(codes::PERMISSION_MISSING));
    }
    let to_user = input.to_user_id.trim();
    if to_user.is_empty() || to_user == actor.user_id().as_str() {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    let target_member: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM owner_members m JOIN identity_users u ON u.id = m.user_id JOIN owners h ON h.id = m.owner_id WHERE m.owner_id = $1 AND m.user_id = $2 AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' AND u.home_city_id = $3 AND h.city_id = $3)",
    )
    .bind(owner_id)
    .bind(to_user)
    .bind(actor.city.code())
    .fetch_one(pool)
    .await?;
    if !target_member {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let days = input.expires_in_days.unwrap_or(7).clamp(1, 30);
    let owner_label = owner_name(pool, owner_id).await?;
    let from_label = person_name(pool, actor.user_id().as_str()).await?;
    let id = new_id("transfer");
    let mut tx = pool.begin().await?;
    let pending: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owner_transfers WHERE owner_id = $1 AND status = 'PENDING')")
        .bind(owner_id)
        .fetch_one(&mut *tx)
        .await?;
    if pending {
        return Err(Error::conflict(TRANSFER_STATE_INVALID));
    }
    sqlx::query(
        "INSERT INTO owner_transfers (id, owner_id, from_user_id, to_user_id, expires_at) VALUES ($1, $2, $3, $4, now() + ($5 || ' days')::interval)",
    )
    .bind(&id)
    .bind(owner_id)
    .bind(actor.user_id().as_str())
    .bind(to_user)
    .bind(days.to_string())
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.transfer.requested",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({ "transferId": id, "toUserId": to_user }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner", owner_id, "owner.transfer_requested", json!({ "ownerId": owner_id, "transferId": id, "toUserId": to_user, "ownerName": owner_label, "fromName": from_label })).await?;
    tx.commit().await?;
    find(pool, owner_id, &id).await
}

pub async fn accept(pool: &PgPool, actor: &Actor, owner_id: &str, transfer_id: &str) -> Result<TransferView> {
    let owner_label = owner_name(pool, owner_id).await?;
    let to_label = person_name(pool, actor.user_id().as_str()).await?;
    let mut tx = pool.begin().await?;
    let row: Option<(String, String, String, DateTime<Utc>)> = sqlx::query_as(
        "SELECT from_user_id, to_user_id, status, expires_at FROM owner_transfers WHERE id = $1 AND owner_id = $2 FOR UPDATE",
    )
    .bind(transfer_id)
    .bind(owner_id)
    .fetch_optional(&mut *tx)
    .await?;
    let Some((from_user, to_user, status, expires_at)) = row else {
        return Err(Error::not_found(codes::NOT_FOUND));
    };
    if status != "PENDING" {
        return Err(Error::conflict(TRANSFER_STATE_INVALID));
    }
    if to_user != actor.user_id().as_str() {
        return Err(Error::forbidden(codes::PERMISSION_MISSING));
    }
    if expires_at <= Utc::now() {
        return Err(Error::conflict(TRANSFER_STATE_INVALID));
    }
    let active: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM owner_members m JOIN identity_users u ON u.id = m.user_id JOIN owners h ON h.id = m.owner_id WHERE m.owner_id = $1 AND m.user_id = $2 AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' AND u.home_city_id = $3 AND h.status = 'ACTIVE' AND h.city_id = $3)",
    )
    .bind(owner_id)
    .bind(&to_user)
    .bind(actor.city.code())
    .fetch_one(&mut *tx)
    .await?;
    if !active {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    sqlx::query("UPDATE owner_members SET is_primary = false WHERE owner_id = $1 AND user_id = $2 AND status = 'ACTIVE'")
        .bind(owner_id)
        .bind(&from_user)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE owner_members SET is_primary = true WHERE owner_id = $1 AND user_id = $2 AND status = 'ACTIVE'")
        .bind(owner_id)
        .bind(&to_user)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE owner_transfers SET status = 'ACCEPTED', resolved_at = now() WHERE id = $1")
        .bind(transfer_id)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.ownership.transferred",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({ "transferId": transfer_id, "fromUserId": from_user, "toUserId": to_user }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner", owner_id, "owner.transfer_accepted", json!({ "ownerId": owner_id, "transferId": transfer_id, "fromUserId": from_user, "toUserId": to_user, "ownerName": owner_label, "toName": to_label })).await?;
    tx.commit().await?;
    find(pool, owner_id, transfer_id).await
}

pub async fn cancel(pool: &PgPool, actor: &Actor, owner_id: &str, transfer_id: &str) -> Result<TransferView> {
    let mut tx = pool.begin().await?;
    let row: Option<(String, String, String)> = sqlx::query_as(
        "SELECT from_user_id, to_user_id, status FROM owner_transfers WHERE id = $1 AND owner_id = $2 FOR UPDATE",
    )
    .bind(transfer_id)
    .bind(owner_id)
    .fetch_optional(&mut *tx)
    .await?;
    let Some((from_user, to_user, status)) = row else {
        return Err(Error::not_found(codes::NOT_FOUND));
    };
    if status != "PENDING" {
        return Err(Error::conflict(TRANSFER_STATE_INVALID));
    }
    if from_user != actor.user_id().as_str() {
        return Err(Error::forbidden(codes::PERMISSION_MISSING));
    }
    sqlx::query("UPDATE owner_transfers SET status = 'CANCELLED', resolved_at = now() WHERE id = $1")
        .bind(transfer_id)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.transfer.cancelled",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({ "transferId": transfer_id }),
    })
    .await?;
    let owner_label = owner_name(pool, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "owner", owner_id, "owner.transfer_cancelled", json!({ "ownerId": owner_id, "transferId": transfer_id, "toUserId": to_user, "ownerName": owner_label })).await?;
    tx.commit().await?;
    find(pool, owner_id, transfer_id).await
}

async fn find(pool: &PgPool, owner_id: &str, transfer_id: &str) -> Result<TransferView> {
    let sql = format!(r#"SELECT {COLUMNS}{FROM} WHERE t.owner_id = $1 AND t.id = $2"#);
    sqlx::query_as::<_, TransferView>(&sql)
        .bind(owner_id)
        .bind(transfer_id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| Error::not_found(codes::NOT_FOUND))
}
