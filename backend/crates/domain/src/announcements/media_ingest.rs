use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::storage::Storage;
use sqlx::PgPool;

use super::media_derivatives::{public_key_stem, DerivativeSet};
use super::media_image::{detect, MAX_INPUT_BYTES};
use super::media_messages::MEDIA_UNSUPPORTED;
use super::media_publish::{delete_set, derive_and_store, format_of, original_key, upload_original, Stored};
use super::messages::OFFER_MEDIA_CONTENT_INVALID;
use crate::properties::media::delete_image;

pub struct Ingested {
    pub storage_key: String,
    pub public_key: String,
    pub stored: Stored,
}

pub fn check_size(content: &[u8]) -> Result<()> {
    if content.is_empty() || content.len() > MAX_INPUT_BYTES {
        return Err(Error::bad_request(OFFER_MEDIA_CONTENT_INVALID));
    }
    Ok(())
}

pub async fn ingest(
    storage: &Storage,
    city: City,
    listing_id: &str,
    media_id: &str,
    mime_type: &str,
    content: Vec<u8>,
) -> Result<Ingested> {
    check_size(&content)?;
    let format = format_of(mime_type).ok_or_else(|| Error::bad_request(MEDIA_UNSUPPORTED))?;
    detect(mime_type, &content).map_err(super::media_publish::issue_error)?;
    let storage_key = original_key(city, media_id, format)?;
    let public_key = public_key_stem(&storage_key, listing_id)
        .ok_or_else(|| Error::internal("listing media public key could not be built"))?;
    let stored = derive_and_store(storage, &public_key, content.clone(), format).await?;
    if let Err(error) = upload_original(storage, &storage_key, format, &content).await {
        delete_set(storage, &stored.derivatives).await;
        return Err(error.into());
    }
    Ok(Ingested { storage_key, public_key, stored })
}

pub async fn discard(storage: &Storage, ingested: &Ingested) {
    let _ = delete_image(storage, &ingested.storage_key).await;
    delete_set(storage, &ingested.stored.derivatives).await;
}

pub async fn public_key_in_use(pool: &PgPool, public_key: &str) -> bool {
    sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM listing_media WHERE public_key = $1)
             OR EXISTS (SELECT 1 FROM listing_revision_media WHERE public_key = $1)",
    )
    .bind(public_key)
    .fetch_one(pool)
    .await
    .unwrap_or(true)
}

pub async fn release_derivatives(
    pool: &PgPool,
    storage: &Storage,
    public_key: Option<&str>,
    derivatives: &serde_json::Value,
) {
    let Some(public_key) = public_key else { return };
    if public_key_in_use(pool, public_key).await {
        return;
    }
    delete_set(storage, &DerivativeSet::from_value(derivatives)).await;
}
