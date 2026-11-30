use std::collections::HashMap;

use base64::Engine;
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::files::clean_file_name;
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, OFFERS_WRITE};
use kernel::storage::Storage;
use serde_json::json;

use super::media_view::{OfferMediaRemoved, OfferMediaRow, OfferMediaView};
use super::messages::{
    OFFER_MEDIA_ALT_TOO_LONG, OFFER_MEDIA_CONTENT_INVALID, OFFER_MEDIA_COVER_CANNOT_BE_CLEARED,
    OFFER_MEDIA_COVER_NOT_READY, OFFER_MEDIA_LIMIT_REACHED, OFFER_MEDIA_MIME_TYPE_INVALID,
};
use super::query_media;
use super::query_public;
use super::service_scope::{ensure_media_editable, ensure_version, locked_offer, owned_offer};
use super::types::{AddOfferMediaInput, RemoveOfferMediaInput, UpdateOfferMediaInput};
use crate::properties::media::{
    check_image, clean_alt_text, delete_image, image_url, upload_image, ImageFolder,
};

const MAX_MIME_TYPE_LENGTH: usize = 32;
pub(super) const MAX_MEDIA_PER_OFFER: i64 = 12;

pub async fn presign(storage: &Storage, key: Option<&str>) -> Option<String> {
    let key = key?;
    match image_url(storage, key).await {
        Ok(url) => Some(url),
        Err(error) => {
            tracing::warn!(error = %error, "offer media url unavailable");
            None
        }
    }
}

pub async fn cover_urls(
    kernel: &Kernel,
    city: City,
    offer_ids: &[String],
) -> HashMap<String, String> {
    let mut urls = HashMap::new();
    let Ok(keys) = query_public::cover_keys(kernel.db.pool(), city, offer_ids).await else {
        return urls;
    };
    for (offer_id, key) in keys {
        if let Some(url) = presign(&kernel.storage, Some(&key)).await {
            urls.insert(offer_id, url);
        }
    }
    urls
}

pub(super) async fn to_view(kernel: &Kernel, row: OfferMediaRow) -> OfferMediaView {
    let url = presign(&kernel.storage, row.storage_key.as_deref()).await;
    row.into_view(url)
}

pub async fn list(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    page: PageRequest,
) -> Result<Page<OfferMediaView>> {
    owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let (rows, total) = query_media::list(kernel.db.pool(), offer_id, page).await?;
    let mut views = Vec::with_capacity(rows.len());
    for row in rows {
        views.push(to_view(kernel, row).await);
    }
    Ok(Page::new(views, total, page))
}

fn alt_text(value: &str) -> Result<String> {
    clean_alt_text(value).map_err(|_| Error::bad_request(OFFER_MEDIA_ALT_TOO_LONG))
}

pub async fn add(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: AddOfferMediaInput,
) -> Result<OfferMediaView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let preview = owned_offer(pool, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_media_editable(&preview)?;
    let file_name = clean_file_name(&input.file_name)?;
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
    let media_id = new_id("omed");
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
    let mut tx = match pool.begin().await {
        Ok(tx) => tx,
        Err(error) => {
            let _ = delete_image(&kernel.storage, &storage_key).await;
            return Err(error.into());
        }
    };
    let persisted = async {
        let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
        ensure_media_editable(&offer)?;
        if query_media::count(&mut tx, offer_id).await? >= MAX_MEDIA_PER_OFFER {
            return Err(Error::conflict(OFFER_MEDIA_LIMIT_REACHED)
                .with_params(json!({ "max": MAX_MEDIA_PER_OFFER })));
        }
        let position = query_media::next_position(&mut tx, offer_id).await?;
        let is_cover = !query_media::has_cover(&mut tx, offer_id).await?;
        query_media::insert(
            &mut tx,
            query_media::NewOfferMedia {
                id: &media_id,
                offer_id,
                position,
                is_cover,
                alt_en: &alt_en,
                alt_fr: &alt_fr,
                file_name: &file_name,
                mime_type: &input.mime_type,
                size_bytes: content.len() as i32,
                storage_key: Some(&storage_key),
                status: "READY",
            },
        )
        .await?;
        if !query_media::bump_offer(&mut tx, offer_id, offer.version).await? {
            return Err(Error::conflict(super::messages::OFFER_VERSION_CONFLICT));
        }
        audit::record(
            &mut tx,
            &actor.audit(),
            AuditEntry {
                action: "offer.media_added",
                resource_type: "offer",
                resource_id: offer_id,
                reason: None,
                change: json!({ "mediaId": media_id, "sizeBytes": content.len() }),
            },
        )
        .await?;
        Ok::<(), Error>(())
    }
    .await;
    if let Err(error) = persisted {
        let _ = delete_image(&kernel.storage, &storage_key).await;
        return Err(error);
    }
    if let Err(error) = tx.commit().await {
        let _ = delete_image(&kernel.storage, &storage_key).await;
        return Err(error.into());
    }
    let row = query_media::find(pool, offer_id, &media_id)
        .await?
        .ok_or_else(|| Error::not_found(super::messages::OFFER_MEDIA_NOT_FOUND))?;
    Ok(to_view(kernel, row).await)
}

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
        .ok_or_else(|| Error::not_found(super::messages::OFFER_MEDIA_NOT_FOUND))?;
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
        return Err(Error::conflict(super::messages::OFFER_VERSION_CONFLICT));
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
        .ok_or_else(|| Error::not_found(super::messages::OFFER_MEDIA_NOT_FOUND))?;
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
        .ok_or_else(|| Error::not_found(super::messages::OFFER_MEDIA_NOT_FOUND))?;
    let storage_key = media.storage_key.clone();
    let was_cover = media.is_cover;
    query_media::delete(&mut tx, media_id).await?;
    let ids = query_media::positions(&mut tx, offer_id).await?;
    query_media::apply_positions(&mut tx, offer_id, &ids).await?;
    if was_cover {
        query_media::promote_first_ready(&mut tx, offer_id).await?;
    }
    if !query_media::bump_offer(&mut tx, offer_id, offer.version).await? {
        return Err(Error::conflict(super::messages::OFFER_VERSION_CONFLICT));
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
    if let Some(key) = storage_key {
        if !crate::properties::media::key_in_use(pool, &key)
            .await
            .unwrap_or(true)
        {
            if let Err(error) = delete_image(&kernel.storage, &key).await {
                tracing::warn!(media_id, error = %error, "offer media object deletion failed");
            }
        }
    }
    Ok(OfferMediaRemoved {
        media_id: media_id.to_string(),
    })
}

pub use super::media_reorder::reorder;
