use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;

use super::events;
use super::listing_property::linked_property;
use super::listing_ready::{prepare, CheckContext};
use super::listing_rows::{load_content, replace_index, write_content, Target};
use super::messages::{OFFER_NOT_EDITABLE, OFFER_NOT_FOUND};
use super::offer_inputs::UpdateOfferInput;
use super::owner_view::OfferOwnerView;
use super::query_owner;
use super::readiness;
use super::service::with_cover;
use super::service_scope::{ensure_editable, ensure_version, locked_offer};
use super::types::{CHANGES_REQUESTED, DRAFT, LIVE, PAUSED, PENDING};

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: UpdateOfferInput,
) -> Result<OfferOwnerView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let new_property = input
        .property_id
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string);
    let unlink = input.clear_fields.iter().any(|field| field == "propertyId");
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    if offer.status == LIVE {
        if new_property.is_some() || unlink {
            return Err(Error::conflict(OFFER_NOT_EDITABLE).with_params(json!({ "status": offer.status })));
        }
        ensure_version(offer.version, input.expected_version)?;
        super::revisions::apply_live_patch(pool, &mut tx, actor, &offer, &input).await?;
        tx.commit().await?;
        return reload(kernel, actor, owner_id, offer_id).await;
    }
    ensure_editable(&offer)?;
    ensure_version(offer.version, input.expected_version)?;
    let moves_to_review = offer.status == PAUSED;
    let current = load_content(&mut tx, Target::Listing, offer_id).await?;
    let next = current.clone().apply(&input)?;
    let rescoped = next.category_id != current.category_id
        || next.listing_type != current.listing_type
        || new_property.is_some()
        || unlink;
    if rescoped && !matches!(offer.status.as_str(), DRAFT | CHANGES_REQUESTED) {
        return Err(Error::conflict(OFFER_NOT_EDITABLE).with_params(json!({ "status": offer.status })));
    }
    let property_id = if unlink { None } else { new_property.clone().or_else(|| offer.property_id.clone()) };
    if let Some(linked) = property_id.as_deref() {
        if rescoped {
            linked_property(pool, actor, owner_id, next.listing_type.as_deref(), linked, offer_id).await?;
        }
    }
    let seller_type = query_owner::seller_type(&mut tx, owner_id).await?;
    let photo_count = query_owner::ready_photo_count(&mut tx, offer_id).await?;
    let ctx = CheckContext { seller_type: &seller_type, photo_count, publishing: false };
    let prepared = prepare(pool, actor.city, next, ctx).await?;
    write_content(
        &mut tx,
        Target::Listing,
        offer_id,
        &prepared.content,
        Some(prepared.schema.rules.contact_mode.as_str()),
    )
    .await?;
    sqlx::query(
        r#"UPDATE listings SET property_id = $2,
           status = CASE WHEN $3 THEN 'PENDING' ELSE status END,
           paused_at = CASE WHEN $3 THEN NULL ELSE paused_at END,
           moderation_reason_code = CASE WHEN $3 THEN NULL ELSE moderation_reason_code END,
           moderation_guidance = CASE WHEN $3 THEN NULL ELSE moderation_guidance END,
           version = version + 1, updated_at = now() WHERE id = $1"#,
    )
    .bind(offer_id)
    .bind(property_id.as_deref())
    .bind(moves_to_review)
    .execute(&mut *tx)
    .await?;
    if moves_to_review {
        let updated = query_owner::lock(&mut tx, offer_id)
            .await?
            .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
        readiness::ensure_offer_ready(pool, &mut tx, &updated, actor.city).await?;
    }
    replace_index(&mut tx, offer_id).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.update",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({
                "fromVersion": offer.version,
                "fromStatus": offer.status,
                "toStatus": if moves_to_review { PENDING } else { offer.status.as_str() },
            }),
        },
    )
    .await?;
    let [title_en, title_fr, _, _] = prepared.content.mirror();
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    let event = if moves_to_review { "offer.submitted" } else { "offer.updated" };
    outbox::enqueue(
        &mut tx,
        actor.city,
        "offer",
        offer_id,
        event,
        events::offer_data(offer_id, owner_id, owner_user, &title_en, &title_fr),
    )
    .await?;
    tx.commit().await?;
    reload(kernel, actor, owner_id, offer_id).await
}

async fn reload(kernel: &Kernel, actor: &Actor, owner_id: &str, offer_id: &str) -> Result<OfferOwnerView> {
    let offer = query_owner::find_owned(kernel.db.pool(), owner_id, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    Ok(with_cover(kernel, offer, actor.city).await)
}
