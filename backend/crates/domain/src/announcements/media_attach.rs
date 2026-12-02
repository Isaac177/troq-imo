use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;
use sqlx::{Postgres, Transaction};

use super::media_derivatives::{public_key_stem, PROCESSING};
use super::media_job;
use super::media_limits::{ensure_room, photo_limit};
use super::media_service::to_view;
use super::media_view::OfferMediaView;
use super::messages::{OFFER_MEDIA_NOT_FOUND, OFFER_VERSION_CONFLICT};
use super::query_media;
use super::service_scope::{ensure_media_editable, locked_offer};
use super::types::AttachPropertyMediaInput;

const MAX_ATTACH_PER_CALL: usize = 12;

#[derive(sqlx::FromRow)]
struct PropertyPhoto {
    id: String,
    alt_en: String,
    alt_fr: String,
    file_name: String,
    mime_type: String,
    size_bytes: i32,
    storage_key: String,
}

async fn property_photos(
    tx: &mut Transaction<'_, Postgres>,
    property_id: Option<&str>,
    ids: &[String],
) -> Result<Vec<PropertyPhoto>> {
    let Some(property_id) = property_id else {
        return Ok(Vec::new());
    };
    Ok(sqlx::query_as::<_, PropertyPhoto>(
        r#"SELECT id, "altEn" AS alt_en, "altFr" AS alt_fr, "fileName" AS file_name, "mimeType" AS mime_type,
                  "sizeBytes" AS size_bytes, "storageKey" AS storage_key
           FROM stay_property_media
           WHERE "propertyId" = $1 AND status = 'READY' AND "storageKey" IS NOT NULL AND id = ANY($2)
           ORDER BY "sortOrder", "createdAt", id"#,
    )
    .bind(property_id)
    .bind(ids.to_vec())
    .fetch_all(&mut **tx)
    .await?)
}

async fn already_attached(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    storage_key: &str,
) -> Result<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM listing_media WHERE listing_id = $1 AND storage_key = $2)",
    )
    .bind(offer_id)
    .bind(storage_key)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn attach_property_media(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: AttachPropertyMediaInput,
) -> Result<Vec<OfferMediaView>> {
    actor.ensure_writable()?;
    let mut requested: Vec<String> = Vec::new();
    for id in input.property_media_ids {
        if !requested.contains(&id) {
            requested.push(id);
        }
    }
    if requested.is_empty() || requested.len() > MAX_ATTACH_PER_CALL {
        return Err(Error::bad_request(OFFER_MEDIA_NOT_FOUND)
            .with_params(json!({ "max": MAX_ATTACH_PER_CALL })));
    }
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_media_editable(&offer)?;
    let max = photo_limit(pool, offer.category_id.as_deref()).await?;
    let photos = property_photos(&mut tx, offer.property_id.as_deref(), &requested).await?;
    if photos.len() != requested.len() {
        return Err(Error::not_found(OFFER_MEDIA_NOT_FOUND));
    }
    let mut count = query_media::count(&mut tx, offer_id).await?;
    let mut has_cover = query_media::has_cover(&mut tx, offer_id).await?;
    let mut added: Vec<String> = Vec::new();
    for photo in &photos {
        if already_attached(&mut tx, offer_id, &photo.storage_key).await? {
            continue;
        }
        ensure_room(count, 1, max)?;
        let media_id = new_id("omed");
        let position = query_media::next_position(&mut tx, offer_id).await?;
        query_media::insert(
            &mut tx,
            query_media::NewOfferMedia {
                id: &media_id,
                offer_id,
                position,
                is_cover: !has_cover,
                alt_en: &photo.alt_en,
                alt_fr: &photo.alt_fr,
                file_name: &photo.file_name,
                mime_type: &photo.mime_type,
                size_bytes: photo.size_bytes,
                storage_key: Some(&photo.storage_key),
                status: "READY",
                public_key: public_key_stem(&photo.storage_key, offer_id).as_deref(),
                width: None,
                height: None,
                derivatives: &json!({}),
                processing_status: PROCESSING,
                content_hash: None,
            },
        )
        .await?;
        sqlx::query("UPDATE listing_media SET source_property_media_id = $2 WHERE id = $1")
            .bind(&media_id)
            .bind(&photo.id)
            .execute(&mut *tx)
            .await?;
        has_cover = true;
        count += 1;
        added.push(media_id);
    }
    if !added.is_empty() && !query_media::bump_offer(&mut tx, offer_id, offer.version).await? {
        return Err(Error::conflict(OFFER_VERSION_CONFLICT));
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.media_attached",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "propertyMediaIds": requested, "mediaIds": added }),
        },
    )
    .await?;
    tx.commit().await?;
    if !added.is_empty() {
        media_job::process_listing(kernel, offer_id).await;
    }
    let mut views = Vec::with_capacity(added.len());
    for media_id in &added {
        if let Some(row) = query_media::find(pool, offer_id, media_id).await? {
            views.push(to_view(kernel, row).await);
        }
    }
    Ok(views)
}
