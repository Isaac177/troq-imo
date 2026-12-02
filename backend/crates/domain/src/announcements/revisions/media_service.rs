use base64::Engine;
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;
use sqlx::{Postgres, Transaction};

use super::media_queries::{self, NewRevisionMedia};
use super::queries;
use super::view::{OfferRevisionPhotoView, RevisionMediaRow};
use crate::announcements::events;
use crate::announcements::media_service::{presign, MAX_MEDIA_PER_OFFER};
use crate::announcements::messages::{
    OFFER_MEDIA_ALT_TOO_LONG, OFFER_MEDIA_CONTENT_INVALID, OFFER_MEDIA_LIMIT_REACHED,
    OFFER_MEDIA_MIME_TYPE_INVALID, OFFER_MEDIA_NOT_FOUND, OFFER_REVISION_NOT_PENDING,
};
use crate::announcements::owner_view::OfferOwnerRow;
use crate::announcements::service_scope::{ensure_version, locked_offer};
use crate::announcements::types::{RevisionMediaFromPropertyInput, RevisionMediaInput, PENDING};
use crate::properties::media::{
    check_image, clean_alt_text, delete_image, upload_image, ImageFolder,
};

const MAX_MIME_TYPE_LENGTH: usize = 32;

pub(super) fn alt_text(value: &str) -> Result<String> {
    clean_alt_text(value).map_err(|_| Error::bad_request(OFFER_MEDIA_ALT_TOO_LONG))
}

pub(super) async fn locked(
    tx: &mut Transaction<'_, Postgres>,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
) -> Result<(OfferOwnerRow, super::view::OfferRevisionRow)> {
    let offer = locked_offer(tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    let revision = queries::lock(tx, offer_id, revision_id).await?;
    if revision.status != PENDING {
        return Err(Error::conflict(OFFER_REVISION_NOT_PENDING)
            .with_params(json!({ "status": revision.status })));
    }
    Ok((offer, revision))
}

pub(super) async fn mark_submitted(
    tx: &mut Transaction<'_, Postgres>,
    actor: &Actor,
    offer: &OfferOwnerRow,
    revision_id: &str,
) -> Result<()> {
    if queries::mark_submitted(tx, revision_id).await? {
        let owner_user = events::owner_user(tx, &offer.owner_id).await?;
        outbox::enqueue(
            tx,
            actor.city,
            "offer",
            &offer.id,
            "offer.revision_submitted",
            events::offer_data(
                &offer.id,
                &offer.owner_id,
                owner_user,
                &offer.title_en,
                &offer.title_fr,
            ),
        )
        .await?;
    }
    Ok(())
}

pub(super) async fn media_view(kernel: &Kernel, row: RevisionMediaRow) -> OfferRevisionPhotoView {
    let url = presign(&kernel.storage, row.storage_key.as_deref()).await;
    row.into_view(url)
}

pub async fn add(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    input: RevisionMediaInput,
) -> Result<OfferRevisionPhotoView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let file_name = kernel::files::clean_file_name(&input.file_name)?;
    if input.mime_type.chars().count() > MAX_MIME_TYPE_LENGTH {
        return Err(Error::bad_request(OFFER_MEDIA_MIME_TYPE_INVALID));
    }
    let alt_en = alt_text(&input.alt_en)?;
    let alt_fr = alt_text(&input.alt_fr)?;
    let content = base64::engine::general_purpose::STANDARD
        .decode(input.content_base64.trim())
        .map_err(|_| Error::bad_request(OFFER_MEDIA_CONTENT_INVALID))?;
    let image_type = check_image(&input.mime_type, &content)
        .map_err(|_| Error::bad_request(OFFER_MEDIA_CONTENT_INVALID))?;
    let media_id = new_id("orevm");
    let storage_key = upload_image(
        &kernel.storage,
        actor.city,
        ImageFolder::Offer,
        &media_id,
        image_type,
        &content,
    )
    .await
    .map_err(|error| Error::internal(error.to_string()))?;
    let mut tx = pool.begin().await?;
    let (offer, revision) = locked(&mut tx, actor, owner_id, offer_id, revision_id).await?;
    let outcome = async {
        ensure_version(revision.version, input.expected_revision_version)?;
        if media_queries::count(&mut tx, revision_id).await? >= MAX_MEDIA_PER_OFFER {
            return Err(Error::conflict(OFFER_MEDIA_LIMIT_REACHED)
                .with_params(json!({ "max": MAX_MEDIA_PER_OFFER })));
        }
        let position = media_queries::next_position(&mut tx, revision_id).await?;
        let is_cover = !media_queries::has_cover(&mut tx, revision_id).await?;
        media_queries::insert(
            &mut tx,
            NewRevisionMedia {
                id: &media_id,
                revision_id,
                live_media_id: None,
                position,
                is_cover,
                alt_en: &alt_en,
                alt_fr: &alt_fr,
                file_name: &file_name,
                mime_type: &input.mime_type,
                size_bytes: content.len() as i32,
                status: "READY",
                storage_key: Some(&storage_key),
                source_property_media_id: None,
            },
        )
        .await?;
        queries::bump(&mut tx, revision_id, revision.version).await?;
        mark_submitted(&mut tx, actor, &offer, revision_id).await?;
        audit::record(
            &mut tx,
            &actor.audit(),
            AuditEntry {
                action: "offer.revision_media_added",
                resource_type: "offer",
                resource_id: offer_id,
                reason: None,
                change: json!({ "revisionId": revision_id, "mediaId": media_id }),
            },
        )
        .await?;
        Ok::<(), Error>(())
    }
    .await;
    if let Err(error) = outcome {
        let _ = tx.rollback().await;
        let _ = delete_image(&kernel.storage, &storage_key).await;
        return Err(error);
    }
    tx.commit().await?;
    let row = media_queries::list(pool, revision_id).await?;
    let found = row
        .into_iter()
        .find(|item| item.id == media_id)
        .ok_or_else(|| Error::not_found(OFFER_MEDIA_NOT_FOUND))?;
    let _ = offer;
    Ok(media_view(kernel, found).await)
}

use super::property_photos::property_photos;

pub async fn attach_property(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    input: RevisionMediaFromPropertyInput,
) -> Result<Vec<OfferRevisionPhotoView>> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut requested: Vec<String> = Vec::new();
    for id in input.property_media_ids {
        if !requested.contains(&id) {
            requested.push(id);
        }
    }
    if requested.is_empty() || requested.len() > MAX_MEDIA_PER_OFFER as usize {
        return Err(Error::bad_request(OFFER_MEDIA_NOT_FOUND));
    }
    let mut tx = pool.begin().await?;
    let (offer, revision) = locked(&mut tx, actor, owner_id, offer_id, revision_id).await?;
    ensure_version(revision.version, input.expected_revision_version)?;
    let photos = property_photos(&mut tx, offer.property_id.as_deref(), &requested).await?;
    if photos.len() != requested.len() {
        return Err(Error::not_found(OFFER_MEDIA_NOT_FOUND));
    }
    let mut count = media_queries::count(&mut tx, revision_id).await?;
    let mut has_cover = media_queries::has_cover(&mut tx, revision_id).await?;
    let mut added: Vec<String> = Vec::new();
    for (property_media_id, alt_en, alt_fr, file_name, mime_type, size_bytes, storage_key) in
        &photos
    {
        let already: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM listing_revision_media WHERE revision_id = $1 AND storage_key = $2)",
        )
        .bind(revision_id)
        .bind(storage_key)
        .fetch_one(&mut *tx)
        .await?;
        if already {
            continue;
        }
        if count >= MAX_MEDIA_PER_OFFER {
            return Err(Error::conflict(OFFER_MEDIA_LIMIT_REACHED)
                .with_params(json!({ "max": MAX_MEDIA_PER_OFFER })));
        }
        let id = new_id("orevm");
        let position = media_queries::next_position(&mut tx, revision_id).await?;
        media_queries::insert(
            &mut tx,
            NewRevisionMedia {
                id: &id,
                revision_id,
                live_media_id: None,
                position,
                is_cover: !has_cover,
                alt_en,
                alt_fr,
                file_name,
                mime_type,
                size_bytes: *size_bytes,
                status: "READY",
                storage_key: Some(storage_key),
                source_property_media_id: Some(property_media_id),
            },
        )
        .await?;
        has_cover = true;
        count += 1;
        added.push(id);
    }
    if !added.is_empty() {
        queries::bump(&mut tx, revision_id, revision.version).await?;
        mark_submitted(&mut tx, actor, &offer, revision_id).await?;
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_media_attached",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "revisionId": revision_id, "mediaIds": added }),
        },
    )
    .await?;
    tx.commit().await?;
    let rows = media_queries::list(pool, revision_id).await?;
    let mut views = Vec::new();
    for row in rows.into_iter().filter(|row| added.contains(&row.id)) {
        views.push(media_view(kernel, row).await);
    }
    Ok(views)
}

pub use super::media_edit::{remove, reorder, update};
