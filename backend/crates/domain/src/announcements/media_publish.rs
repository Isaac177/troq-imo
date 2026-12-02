use std::sync::OnceLock;

use kernel::city::City;
use kernel::error::Error;
use kernel::storage::{key_for, Scope, Storage, StorageError, StorageResult, Visibility};
use sha2::{Digest, Sha256};
use tokio::sync::Semaphore;

use super::media_derivatives::{derivative_key, Derivative, DerivativeSet};
use super::media_image::{process, MediaIssue, Processed, SourceFormat};
use super::media_messages::{MEDIA_CORRUPT, MEDIA_UNSUPPORTED};

const PARALLEL_PROCESSING: usize = 2;
const ORIGINAL_FOLDER: &str = "offers";

pub struct Stored {
    pub width: i32,
    pub height: i32,
    pub content_hash: String,
    pub derivatives: DerivativeSet,
}

pub enum DeriveError {
    Media(MediaIssue),
    Storage(StorageError),
    Worker,
}

impl From<DeriveError> for Error {
    fn from(error: DeriveError) -> Self {
        match error {
            DeriveError::Media(issue) => issue_error(issue),
            DeriveError::Storage(error) => error.into(),
            DeriveError::Worker => Error::internal("image worker stopped".to_string()),
        }
    }
}

pub fn issue_error(issue: MediaIssue) -> Error {
    match issue {
        MediaIssue::Unsupported => Error::bad_request(MEDIA_UNSUPPORTED),
        MediaIssue::Corrupt => Error::bad_request(MEDIA_CORRUPT),
    }
}

pub fn original_key(city: City, media_id: &str, format: SourceFormat) -> StorageResult<String> {
    let name = format!("{}.{}", hex::encode(Sha256::digest(media_id.as_bytes())), format.extension());
    key_for(&Scope::for_city(city), ORIGINAL_FOLDER, &name)
}

pub async fn upload_original(
    storage: &Storage,
    key: &str,
    format: SourceFormat,
    content: &[u8],
) -> StorageResult<()> {
    storage.put(Visibility::Private, key, content.to_vec(), format.mime()).await
}

fn gate() -> &'static Semaphore {
    static GATE: OnceLock<Semaphore> = OnceLock::new();
    GATE.get_or_init(|| Semaphore::new(PARALLEL_PROCESSING))
}

async fn render(content: Vec<u8>, format: SourceFormat) -> Result<Processed, DeriveError> {
    let _permit = gate().acquire().await.map_err(|_| DeriveError::Worker)?;
    tokio::task::spawn_blocking(move || process(&content, format))
        .await
        .map_err(|_| DeriveError::Worker)?
        .map_err(DeriveError::Media)
}

pub async fn delete_set(storage: &Storage, set: &DerivativeSet) {
    for key in set.keys() {
        if let Err(error) = storage.delete(Visibility::Public, &key).await {
            tracing::warn!(key, error = %error, "listing derivative deletion failed");
        }
    }
}

async fn upload_variants(
    storage: &Storage,
    public_key: &str,
    processed: Processed,
) -> Result<DerivativeSet, DeriveError> {
    let mut set = DerivativeSet::default();
    for variant in processed.variants {
        let key = derivative_key(public_key, variant.size);
        let bytes = variant.bytes.len() as u64;
        if let Err(error) = storage.put(Visibility::Public, &key, variant.bytes, "image/webp").await {
            delete_set(storage, &set).await;
            return Err(DeriveError::Storage(error));
        }
        set.set(variant.size, Derivative { key, width: variant.width, height: variant.height, bytes });
    }
    Ok(set)
}

pub async fn derive_and_store(
    storage: &Storage,
    public_key: &str,
    content: Vec<u8>,
    format: SourceFormat,
) -> Result<Stored, DeriveError> {
    let processed = render(content, format).await?;
    let (width, height) = (processed.width as i32, processed.height as i32);
    let content_hash = processed.content_hash.clone();
    let derivatives = upload_variants(storage, public_key, processed).await?;
    Ok(Stored { width, height, content_hash, derivatives })
}

pub fn format_of(mime_type: &str) -> Option<SourceFormat> {
    match mime_type {
        "image/png" => Some(SourceFormat::Png),
        "image/jpeg" => Some(SourceFormat::Jpeg),
        "image/webp" => Some(SourceFormat::WebP),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn original_keys_are_city_scoped_and_match_the_legacy_shape() {
        let key = original_key(City::GOMA, "omed-1", SourceFormat::Jpeg).unwrap();
        assert!(key.starts_with("goma/offers/"));
        assert!(key.ends_with(".jpg"));
        assert_eq!(key, original_key(City::GOMA, "omed-1", SourceFormat::Jpeg).unwrap());
        assert_ne!(key, original_key(City::KIN, "omed-1", SourceFormat::Jpeg).unwrap());
        assert!(original_key(City::KIN, "omed-1", SourceFormat::WebP).unwrap().ends_with(".webp"));
    }

    #[test]
    fn mime_types_map_to_formats() {
        assert_eq!(format_of("image/webp"), Some(SourceFormat::WebP));
        assert_eq!(format_of("image/gif"), None);
    }

    #[test]
    fn issues_map_to_typed_codes() {
        assert_eq!(issue_error(MediaIssue::Corrupt).code().as_str(), "MEDIA_CORRUPT");
        assert_eq!(issue_error(MediaIssue::Unsupported).code().as_str(), "MEDIA_UNSUPPORTED");
    }
}
