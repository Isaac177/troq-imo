use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use serde_json::json;

use super::media_queries;
use super::media_service::{alt_text, locked, mark_submitted, media_view};
use super::queries;
use super::view::OfferRevisionPhotoView;
use crate::announcements::messages::{
    OFFER_MEDIA_COVER_CANNOT_BE_CLEARED, OFFER_MEDIA_COVER_NOT_READY, OFFER_MEDIA_NOT_FOUND,
    OFFER_MEDIA_ORDER_INVALID,
};
use crate::announcements::service_scope::ensure_version;
use crate::announcements::types::{
    RemoveRevisionMediaInput, ReorderRevisionMediaInput, UpdateRevisionMediaInput,
};
use crate::properties::media::{delete_image, key_in_use};

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    media_id: &str,
    input: UpdateRevisionMediaInput,
) -> Result<OfferRevisionPhotoView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let (_offer, revision) = locked(&mut tx, actor, owner_id, offer_id, revision_id).await?;
    ensure_version(revision.version, input.expected_revision_version)?;
    let media = media_queries::find(&mut tx, revision_id, media_id)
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
    media_queries::update_alt(&mut tx, media_id, alt_en.as_deref(), alt_fr.as_deref()).await?;
    if input.is_cover == Some(true) {
        media_queries::clear_covers(&mut tx, revision_id, Some(media_id)).await?;
        media_queries::set_cover(&mut tx, media_id).await?;
    }
    if let Some(target) = input.position {
        let mut ids = media_queries::positions(&mut tx, revision_id).await?;
        if let Some(index) = ids.iter().position(|id| id == media_id) {
            ids.remove(index);
        }
        let index =
            crate::announcements::query_media::clamp_position(target, ids.len() + 1).min(ids.len());
        ids.insert(index, media_id.to_string());
        media_queries::apply_positions(&mut tx, revision_id, &ids).await?;
    }
    queries::bump(&mut tx, revision_id, revision.version).await?;
    mark_submitted(&mut tx, actor, &_offer, revision_id).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_media_updated",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "revisionId": revision_id, "mediaId": media_id }),
        },
    )
    .await?;
    tx.commit().await?;
    let row = media_queries::list(pool, revision_id)
        .await?
        .into_iter()
        .find(|item| item.id == media_id)
        .ok_or_else(|| Error::not_found(OFFER_MEDIA_NOT_FOUND))?;
    Ok(media_view(kernel, row).await)
}

pub async fn reorder(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    input: ReorderRevisionMediaInput,
) -> Result<Vec<OfferRevisionPhotoView>> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let (_offer, revision) = locked(&mut tx, actor, owner_id, offer_id, revision_id).await?;
    ensure_version(revision.version, input.expected_revision_version)?;
    let current = media_queries::positions(&mut tx, revision_id).await?;
    let mut requested = input.media_ids.clone();
    requested.sort();
    requested.dedup();
    let mut expected = current.clone();
    expected.sort();
    if requested != expected {
        return Err(Error::bad_request(OFFER_MEDIA_ORDER_INVALID));
    }
    media_queries::apply_positions(&mut tx, revision_id, &input.media_ids).await?;
    queries::bump(&mut tx, revision_id, revision.version).await?;
    mark_submitted(&mut tx, actor, &_offer, revision_id).await?;
    tx.commit().await?;
    let rows = media_queries::list(pool, revision_id).await?;
    let mut views = Vec::with_capacity(rows.len());
    for row in rows {
        views.push(media_view(kernel, row).await);
    }
    Ok(views)
}

pub async fn remove(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    media_id: &str,
    input: RemoveRevisionMediaInput,
) -> Result<()> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let (_offer, revision) = locked(&mut tx, actor, owner_id, offer_id, revision_id).await?;
    ensure_version(revision.version, input.expected_revision_version)?;
    let media = media_queries::find(&mut tx, revision_id, media_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_MEDIA_NOT_FOUND))?;
    media_queries::delete(&mut tx, revision_id, media_id).await?;
    let ids = media_queries::positions(&mut tx, revision_id).await?;
    media_queries::apply_positions(&mut tx, revision_id, &ids).await?;
    if media.is_cover {
        media_queries::promote_first_ready(&mut tx, revision_id).await?;
    }
    queries::bump(&mut tx, revision_id, revision.version).await?;
    mark_submitted(&mut tx, actor, &_offer, revision_id).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_media_removed",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "revisionId": revision_id, "mediaId": media_id }),
        },
    )
    .await?;
    tx.commit().await?;
    if media.live_media_id.is_none() && media.source_property_media_id.is_none() {
        if let Some(key) = media.storage_key {
            if !key_in_use(pool, &key).await.unwrap_or(true) {
                if let Err(error) = delete_image(&kernel.storage, &key).await {
                    tracing::warn!(media_id, error = %error, "revision media object deletion failed");
                }
            }
        }
    }
    Ok(())
}
