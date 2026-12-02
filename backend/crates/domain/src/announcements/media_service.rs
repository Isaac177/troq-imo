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

use super::media_ingest::{self, discard};
use super::media_limits::{ensure_room, photo_limit};
use super::media_urls::{self, Resolved};
use super::media_view::{OfferMediaRow, OfferMediaView};
use super::messages::{
    OFFER_MEDIA_ALT_TOO_LONG, OFFER_MEDIA_CONTENT_INVALID, OFFER_MEDIA_MIME_TYPE_INVALID,
};
use super::query_media;
use super::query_public;
use super::service_scope::{ensure_media_editable, locked_offer, owned_offer};
use super::types::AddOfferMediaInput;
use crate::properties::media::{clean_alt_text, image_url};

const MAX_MIME_TYPE_LENGTH: usize = 32;
pub(super) const MAX_MEDIA_PER_OFFER: i64 = super::media_limits::DEFAULT_PHOTO_LIMIT;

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
    match query_public::cover_rows(kernel.db.pool(), city, offer_ids).await {
        Ok(rows) => media_urls::card_urls(&kernel.storage, rows).await,
        Err(error) => {
            tracing::warn!(error = %error, "listing covers unavailable");
            HashMap::new()
        }
    }
}

pub(super) async fn resolved(kernel: &Kernel, row: &OfferMediaRow) -> Resolved {
    media_urls::resolve(
        &kernel.storage,
        row.storage_key.as_deref(),
        &row.derivatives,
        row.width,
        row.height,
    )
    .await
}

pub(super) async fn to_view(kernel: &Kernel, row: OfferMediaRow) -> OfferMediaView {
    let photo = resolved(kernel, &row).await;
    row.into_view(photo)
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

pub(super) fn alt_text(value: &str) -> Result<String> {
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
    let max = photo_limit(pool, preview.category_id.as_deref()).await?;
    let mut counting = pool.begin().await?;
    ensure_room(query_media::count(&mut counting, offer_id).await?, 1, max)?;
    counting.rollback().await?;
    let media_id = new_id("omed");
    let size_bytes = content.len() as i32;
    let ingested = media_ingest::ingest(
        &kernel.storage,
        actor.city,
        offer_id,
        &media_id,
        &input.mime_type,
        content,
    )
    .await?;
    let derivatives = ingested.stored.derivatives.to_value();
    let persisted = async {
        let mut tx = pool.begin().await?;
        let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
        ensure_media_editable(&offer)?;
        ensure_room(query_media::count(&mut tx, offer_id).await?, 1, max)?;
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
                size_bytes,
                storage_key: Some(&ingested.storage_key),
                status: "READY",
                public_key: Some(&ingested.public_key),
                width: Some(ingested.stored.width),
                height: Some(ingested.stored.height),
                derivatives: &derivatives,
                processing_status: super::media_derivatives::READY,
                content_hash: Some(&ingested.stored.content_hash),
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
                change: json!({ "mediaId": media_id, "sizeBytes": size_bytes }),
            },
        )
        .await?;
        tx.commit().await?;
        Ok::<(), Error>(())
    }
    .await;
    if let Err(error) = persisted {
        discard(&kernel.storage, &ingested).await;
        return Err(error);
    }
    let row = query_media::find(pool, offer_id, &media_id)
        .await?
        .ok_or_else(|| Error::not_found(super::messages::OFFER_MEDIA_NOT_FOUND))?;
    Ok(to_view(kernel, row).await)
}

pub use super::media_edit::{remove, update};
pub use super::media_reorder::reorder;
