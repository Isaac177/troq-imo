use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::ids::new_id;
use kernel::outbox;
use serde_json::json;
use sqlx::PgPool;

use super::types::{BecomeOwnerInput, BecomeOwnerView};

type UserRow = (Option<String>, Option<String>, Option<String>, Option<String>, String);

fn fallback_name(row: &UserRow) -> String {
    let full = [row.0.clone().unwrap_or_default(), row.1.clone().unwrap_or_default()]
        .into_iter()
        .map(|part| part.trim().to_string())
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join(" ");
    if !full.is_empty() {
        return full;
    }
    let contact = row.2.clone().or_else(|| row.3.clone()).unwrap_or_default();
    contact.split('@').next().unwrap_or_default().to_string()
}

pub async fn become_owner(pool: &PgPool, actor: &Actor, input: BecomeOwnerInput) -> Result<BecomeOwnerView> {
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let user = sqlx::query_as::<_, UserRow>(
        "SELECT first_name, last_name, email, phone, home_city_id FROM identity_users WHERE id = $1 AND status = 'ACTIVE' FOR UPDATE",
    )
    .bind(actor.user_id().as_str())
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| Error::forbidden(codes::AUTH_REQUIRED))?;
    if user.4 != actor.city.code() {
        return Err(Error::forbidden(codes::CITY_MISMATCH));
    }
    let existing = sqlx::query_as::<_, (String, String)>(
        "SELECT o.id, o.display_name FROM owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = $1 AND m.status = 'ACTIVE' AND o.status = 'ACTIVE' AND o.city_id = $2 ORDER BY m.is_primary DESC, o.id LIMIT 1",
    )
    .bind(actor.user_id().as_str())
    .bind(actor.city.code())
    .fetch_optional(&mut *tx)
    .await?;
    if let Some((owner_id, display_name)) = existing {
        tx.commit().await?;
        return Ok(BecomeOwnerView { owner_id, display_name, created: false });
    }
    let requested = input.display_name.as_deref().map(str::trim).unwrap_or_default().to_string();
    let display_name = if requested.is_empty() { fallback_name(&user) } else { requested };
    if display_name.is_empty() || display_name.chars().count() > 160 {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    let owner_id = new_id("owner");
    let issued = kernel::numbering::issue(&mut tx, kernel::numbering::NumberScope::Owner, actor.city).await?;
    sqlx::query("INSERT INTO owners (id, city_id, display_name, kind, status, record_number) VALUES ($1, $2, $3, 'INDIVIDUAL', 'ACTIVE', $4)")
        .bind(&owner_id)
        .bind(actor.city.code())
        .bind(&display_name)
        .bind(issued.value)
        .execute(&mut *tx)
        .await?;
    sqlx::query("INSERT INTO owner_members (id, owner_id, user_id, is_primary, status) VALUES ($1, $2, $3, true, 'ACTIVE')")
        .bind(new_id("member"))
        .bind(&owner_id)
        .bind(actor.user_id().as_str())
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE identity_users SET role = 'owner' WHERE id = $1 AND role = 'guest'")
        .bind(actor.user_id().as_str())
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE owner_applications SET status = 'WITHDRAWN', updated_at = now() WHERE applicant_user_id = $1 AND status IN ('DRAFT', 'PENDING_REVIEW')")
        .bind(actor.user_id().as_str())
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.self_created",
        resource_type: "owner",
        resource_id: &owner_id,
        reason: None,
        change: json!({ "kind": "INDIVIDUAL" }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner", &owner_id, "owner.created", json!({ "ownerId": owner_id, "applicationId": null })).await?;
    tx.commit().await?;
    Ok(BecomeOwnerView { owner_id, display_name, created: true })
}
