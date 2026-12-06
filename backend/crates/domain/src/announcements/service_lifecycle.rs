use chrono::Utc;
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::permissions::names::{OFFERS_PUBLISH, OFFERS_WRITE};
use serde_json::json;

use super::events;
use super::messages::{OFFER_EXPIRED, OFFER_INVALID_STATUS, OFFER_LIVE_EXISTS};
use super::listing_content::exclusivity_kind;
use super::listing_rows::replace_index;
use super::query_owner;
use super::readiness;
use super::service_scope::{ensure_version, locked_offer};
use super::types::{
    OfferActionInput, OfferActionView, CHANGES_REQUESTED, DRAFT, EXPIRED, LIVE, PAUSED, PENDING, REJECTED, REMOVED,
};

fn invalid_status(status: &str, allowed: &[&str]) -> Error {
    Error::conflict(OFFER_INVALID_STATUS).with_params(json!({ "status": status, "allowed": allowed }))
}

pub async fn submit(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: OfferActionInput,
) -> Result<OfferActionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_PUBLISH).await?;
    ensure_version(offer.version, input.expected_version)?;
    if !matches!(offer.status.as_str(), DRAFT | CHANGES_REQUESTED) {
        return Err(invalid_status(&offer.status, &[DRAFT, CHANGES_REQUESTED]));
    }
    readiness::ensure_offer_ready(pool, &mut tx, &offer, actor.city).await?;
    crate::plans::ensure_can_activate_listing(&mut tx, owner_id, offer_id).await?;
    crate::moderation::run_submit_checks(pool, &mut tx, offer_id).await?;
    sqlx::query(
        "UPDATE listings SET status = $2, moderation_reason_code = NULL, moderation_guidance = NULL, version = version + 1, updated_at = now() WHERE id = $1",
    )
    .bind(offer_id)
    .bind(PENDING)
    .execute(&mut *tx)
    .await?;
    replace_index(&mut tx, offer_id).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.submit",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "from": offer.status, "to": PENDING }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "offer", offer_id, "offer.submitted",
        events::offer_data(offer_id, owner_id, owner_user, &offer.title_en, &offer.title_fr)).await?;
    tx.commit().await?;
    Ok(OfferActionView { id: offer_id.to_string(), status: PENDING.to_string(), version: offer.version + 1 })
}

pub async fn pause(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: OfferActionInput,
) -> Result<OfferActionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_version(offer.version, input.expected_version)?;
    if offer.status != LIVE {
        return Err(invalid_status(&offer.status, &[LIVE]));
    }
    sqlx::query("UPDATE listings SET status = $2, paused_at = now(), version = version + 1, updated_at = now() WHERE id = $1")
        .bind(offer_id)
        .bind(PAUSED)
        .execute(&mut *tx)
        .await?;
    replace_index(&mut tx, offer_id).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.pause",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "from": offer.status, "to": PAUSED }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "offer", offer_id, "offer.paused",
        events::offer_data(offer_id, owner_id, owner_user, &offer.title_en, &offer.title_fr)).await?;
    tx.commit().await?;
    Ok(OfferActionView { id: offer_id.to_string(), status: PAUSED.to_string(), version: offer.version + 1 })
}

pub async fn resume(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: OfferActionInput,
) -> Result<OfferActionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_PUBLISH).await?;
    ensure_version(offer.version, input.expected_version)?;
    if offer.status != PAUSED {
        return Err(invalid_status(&offer.status, &[PAUSED]));
    }
    if offer.expires_at.map_or(true, |expires| expires <= Utc::now()) {
        sqlx::query("UPDATE listings SET status = $2, paused_at = NULL, version = version + 1, updated_at = now() WHERE id = $1")
            .bind(offer_id)
            .bind(EXPIRED)
            .execute(&mut *tx)
            .await?;
        replace_index(&mut tx, offer_id).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
            action: "offer.expired",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "from": offer.status, "to": EXPIRED }),
        })
        .await?;
        let owner_user = events::owner_user(&mut tx, owner_id).await?;
        outbox::enqueue(&mut tx, actor.city, "offer", offer_id, "offer.expired",
            events::offer_data(offer_id, owner_id, owner_user, &offer.title_en, &offer.title_fr)).await?;
        tx.commit().await?;
        return Err(Error::conflict(OFFER_EXPIRED));
    }
    let prepared = readiness::ensure_offer_ready(pool, &mut tx, &offer, actor.city).await?;
    if let (Some(property_id), Some(kind)) = (
        offer.property_id.as_deref(),
        exclusivity_kind(prepared.content.listing_type.as_deref()),
    ) {
        if query_owner::other_live(&mut tx, property_id, kind, offer_id).await? {
            return Err(Error::conflict(OFFER_LIVE_EXISTS));
        }
    }
    sqlx::query("UPDATE listings SET status = $2, paused_at = NULL, version = version + 1, updated_at = now() WHERE id = $1")
        .bind(offer_id)
        .bind(LIVE)
        .execute(&mut *tx)
        .await
        .map_err(|error| {
            if super::sql::unique_violation(&error, super::sql::OFFER_LIVE_INDEX) {
                Error::conflict(OFFER_LIVE_EXISTS)
            } else {
                error.into()
            }
        })?;
    replace_index(&mut tx, offer_id).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.resume",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "from": offer.status, "to": LIVE }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "offer", offer_id, "offer.resumed",
        events::offer_data(offer_id, owner_id, owner_user, &offer.title_en, &offer.title_fr)).await?;
    tx.commit().await?;
    Ok(OfferActionView { id: offer_id.to_string(), status: LIVE.to_string(), version: offer.version + 1 })
}

pub async fn renew(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: OfferActionInput,
) -> Result<OfferActionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_PUBLISH).await?;
    ensure_version(offer.version, input.expected_version)?;
    if offer.status != EXPIRED {
        return Err(invalid_status(&offer.status, &[EXPIRED]));
    }
    readiness::ensure_offer_ready(pool, &mut tx, &offer, actor.city).await?;
    crate::plans::ensure_can_activate_listing(&mut tx, owner_id, offer_id).await?;
    sqlx::query(
        "UPDATE listings SET status = $2, expires_at = NULL, reminder_sent_at = NULL, moderation_reason_code = NULL, moderation_guidance = NULL, version = version + 1, updated_at = now() WHERE id = $1",
    )
    .bind(offer_id)
    .bind(PENDING)
    .execute(&mut *tx)
    .await?;
    replace_index(&mut tx, offer_id).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.renew",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "from": offer.status, "to": PENDING }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "offer", offer_id, "offer.submitted",
        events::offer_data(offer_id, owner_id, owner_user, &offer.title_en, &offer.title_fr)).await?;
    tx.commit().await?;
    Ok(OfferActionView { id: offer_id.to_string(), status: PENDING.to_string(), version: offer.version + 1 })
}

pub async fn remove(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: OfferActionInput,
) -> Result<OfferActionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_version(offer.version, input.expected_version)?;
    if offer.status == REMOVED {
        return Err(invalid_status(&offer.status, &[DRAFT, PENDING, LIVE, PAUSED, EXPIRED, REJECTED, CHANGES_REQUESTED]));
    }
    sqlx::query(
        "UPDATE listings SET deleted_from_status = status, deleted_at = now(), deleted_by = $3, status = $2, removed_at = now(), version = version + 1, updated_at = now() WHERE id = $1",
    )
        .bind(offer_id)
        .bind(REMOVED)
        .bind(actor.user_id().as_str())
        .execute(&mut *tx)
        .await?;
    replace_index(&mut tx, offer_id).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.remove",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "from": offer.status, "to": REMOVED }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "offer", offer_id, "offer.removed",
        events::offer_data(offer_id, owner_id, owner_user, &offer.title_en, &offer.title_fr)).await?;
    tx.commit().await?;
    Ok(OfferActionView { id: offer_id.to_string(), status: REMOVED.to_string(), version: offer.version + 1 })
}
