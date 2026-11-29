use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::outbox;
use kernel::permissions::names::{OWNERS_READ, OWNERS_WRITE, PROPERTIES_READ, PROPERTIES_WRITE};
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::PgPool;
use utoipa::ToSchema;

use super::contact_validation;

pub const READ_PERMISSIONS: [&str; 4] = [PROPERTIES_READ, PROPERTIES_WRITE, OWNERS_READ, OWNERS_WRITE];
pub const WRITE_PERMISSIONS: [&str; 2] = [PROPERTIES_WRITE, OWNERS_WRITE];

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOwnerContact {
    pub guest_contact_phone: String,
    pub guest_contact_email: String,
    #[serde(default)]
    pub whatsapp_number: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OwnerContact {
    pub owner_id: String,
    pub guest_contact_phone: String,
    pub guest_contact_email: String,
    pub whatsapp_number: Option<String>,
}

const MEMBER_SQL: &str = "EXISTS (SELECT 1 FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = h.id AND m.user_id = $3 AND m.status = 'ACTIVE' AND u.status = 'ACTIVE')";

pub async fn get_contact(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<OwnerContact> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    actor.require_scoped_any(&READ_PERMISSIONS, Some(owner_id), None)?;
    let row: Option<(String, String, String, Option<String>)> = sqlx::query_as(&format!(
        "SELECT h.id, h.guest_contact_phone, h.guest_contact_email, h.whatsapp_number FROM owners h WHERE h.id = $1 AND h.city_id = $2 AND h.status = 'ACTIVE' AND {MEMBER_SQL}"
    ))
    .bind(owner_id)
    .bind(actor.city.code())
    .bind(actor.user_id().as_str())
    .fetch_optional(pool)
    .await?;
    let (owner_id, guest_contact_phone, guest_contact_email, whatsapp_number) =
        row.ok_or_else(|| Error::not_found(codes::NOT_FOUND))?;
    Ok(OwnerContact { owner_id, guest_contact_phone, guest_contact_email, whatsapp_number })
}

pub async fn update_contact(
    pool: &PgPool,
    actor: &Actor,
    owner_id: &str,
    input: UpdateOwnerContact,
) -> Result<OwnerContact> {
    actor.ensure_writable()?;
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    actor.require_scoped_any(&WRITE_PERMISSIONS, Some(owner_id), None)?;
    let phone = contact_validation::phone(&input.guest_contact_phone)?;
    let email = contact_validation::email(&input.guest_contact_email)?;
    let whatsapp = input.whatsapp_number.as_deref().map(contact_validation::whatsapp).transpose()?;
    let whatsapp_provided = input.whatsapp_number.is_some();
    let mut tx = pool.begin().await?;
    let updated: Option<(String, String, String, Option<String>)> = sqlx::query_as(&format!(
        "UPDATE owners h SET guest_contact_phone = $4, guest_contact_email = $5, whatsapp_number = CASE WHEN $6 THEN $7 ELSE h.whatsapp_number END WHERE h.id = $1 AND h.city_id = $2 AND h.status = 'ACTIVE' AND {MEMBER_SQL} RETURNING h.id, h.guest_contact_phone, h.guest_contact_email, h.whatsapp_number"
    ))
    .bind(owner_id)
    .bind(actor.city.code())
    .bind(actor.user_id().as_str())
    .bind(&phone)
    .bind(&email)
    .bind(whatsapp_provided)
    .bind(whatsapp.flatten())
    .fetch_optional(&mut *tx)
    .await?;
    let Some((owner_id, guest_contact_phone, guest_contact_email, whatsapp_number)) = updated else {
        return Err(Error::not_found(codes::NOT_FOUND));
    };
    let mut fields = vec!["guestContactPhone", "guestContactEmail"];
    if whatsapp_provided {
        fields.push("whatsappNumber");
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.contact.updated",
        resource_type: "owner",
        resource_id: &owner_id,
        reason: None,
        change: json!({ "fields": fields }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner", &owner_id, "owner.contact.updated", json!({ "ownerId": &owner_id })).await?;
    tx.commit().await?;
    Ok(OwnerContact { owner_id, guest_contact_phone, guest_contact_email, whatsapp_number })
}
