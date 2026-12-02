use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;

use super::media_ingest::release_derivatives;
use super::media_service::{alt_text, to_view};
use super::media_view::{OfferMediaRemoved, OfferMediaView};
use super::messages::{
    OFFER_MEDIA_COVER_CANNOT_BE_CLEARED, OFFER_MEDIA_COVER_NOT_READY, OFFER_MEDIA_NOT_FOUND,
    OFFER_VERSION_CONFLICT,
};
use super::query_media;
use super::service_scope::{ensure_media_editable, ensure_version, locked_offer};
use super::types::{RemoveOfferMediaInput, UpdateOfferMediaInput};
use crate::properties::media::delete_image;

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    media_id: &str,
    input: UpdateOfferMediaInput,
) -> Result<OfferMediaView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_media_editable(&offer)?;
    ensure_version(offer.version, input.expected_version)?;
    let media = query_media::find_tx(&mut tx, offer_id, media_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_MEDIA_NOT_FOUND))?;
    if input.is_cover == Some(false) {
        return Err(Error::bad_request(OFFER_MEDIA_COVER_CANNOT_BE_CLEARED));
    }
    if input.is_cover == Some(true) && media.status != "READY" {
        return Err(Error::conflict(OFFER_MEDIA_COVER_NOT_READY));
    }
    let alt_en = input.alt_en.as_deref().map(alt_text).transpose()?;
    let alt_fr = input.alt_fr.as_deref().map(alt_text).transpose()?;
    query_media::update_alt(&mut tx, media_id, alt_en.as_deref(), alt_fr.as_deref()).await?;
    if input.is_cover == Some(true) {
        query_media::clear_covers(&mut tx, offer_id, Some(media_id)).await?;
        query_media::set_cover(&mut tx, media_id).await?;
    }
    if let Some(target) = input.position {
        let mut ids = query_media::positions(&mut tx, offer_id).await?;
        if let Some(index) = ids.iter().position(|id| id == media_id) {
            ids.remove(index);
        }
        let index = query_media::clamp_position(target, ids.len() + 1).min(ids.len());
        ids.insert(index, media_id.to_string());
        query_media::apply_positions(&mut tx, offer_id, &ids).await?;
    }
    if !query_media::bump_offer(&mut tx, offer_id, offer.version).await? {
        return Err(Error::conflict(OFFER_VERSION_CONFLICT));
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.media_updated",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "mediaId": media_id, "isCover": input.is_cover, "position": input.position }),
    })
    .await?;
    tx.commit().await?;
    let row = query_media::find(pool, offer_id, media_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_MEDIA_NOT_FOUND))?;
    Ok(to_view(kernel, row).await)
}

pub async fn remove(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    media_id: &str,
    input: RemoveOfferMediaInput,
) -> Result<OfferMediaRemoved> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_media_editable(&offer)?;
    ensure_version(offer.version, input.expected_version)?;
    let media = query_media::find_tx(&mut tx, offer_id, media_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_MEDIA_NOT_FOUND))?;
    let was_cover = media.is_cover;
    query_media::delete(&mut tx, media_id).await?;
    let ids = query_media::positions(&mut tx, offer_id).await?;
    query_media::apply_positions(&mut tx, offer_id, &ids).await?;
    if was_cover {
        query_media::promote_first_ready(&mut tx, offer_id).await?;
    }
    if !query_media::bump_offer(&mut tx, offer_id, offer.version).await? {
        return Err(Error::conflict(OFFER_VERSION_CONFLICT));
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.media_removed",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "mediaId": media_id }),
        },
    )
    .await?;
    tx.commit().await?;
    if let Some(key) = media.storage_key.as_deref() {
        if !crate::properties::media::key_in_use(pool, key).await.unwrap_or(true) {
            if let Err(error) = delete_image(&kernel.storage, key).await {
                tracing::warn!(media_id, error = %error, "offer media object deletion failed");
            }
        }
    }
    release_derivatives(pool, &kernel.storage, media.public_key.as_deref(), &media.derivatives).await;
    Ok(OfferMediaRemoved {
        media_id: media_id.to_string(),
    })
}
