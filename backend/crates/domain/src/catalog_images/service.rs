use std::collections::HashMap;

use base64::Engine;
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::permissions::names::{CATEGORIES_WRITE, PROPERTIES_MODERATE};
use kernel::storage::Storage;
use serde_json::json;

use super::messages::{CATALOG_IMAGE_INVALID, CATALOG_IMAGE_NOT_FOUND, CATALOG_IMAGE_TOO_LARGE, CATALOG_IMAGE_UNSUPPORTED};
use super::types::{CatalogImageInput, CatalogImageView};
use crate::properties::media::{check_image, delete_image, image_url, upload_global_image, ImageFolder, ImageRejection, ImageType};

#[derive(Debug, Clone, Copy)]
pub enum Target {
    Category,
    PropertyType,
}

impl Target {
    fn table(self) -> &'static str {
        match self {
            Self::Category => "categories",
            Self::PropertyType => "property_types",
        }
    }

    fn key_column(self) -> &'static str {
        match self {
            Self::Category => "id",
            Self::PropertyType => "code",
        }
    }

    fn permission(self) -> &'static str {
        match self {
            Self::Category => CATEGORIES_WRITE,
            Self::PropertyType => PROPERTIES_MODERATE,
        }
    }

    fn resource(self) -> &'static str {
        match self {
            Self::Category => "category",
            Self::PropertyType => "property_type",
        }
    }
}

fn rejection(reason: ImageRejection) -> Error {
    match reason {
        ImageRejection::TooLarge => Error::bad_request(CATALOG_IMAGE_TOO_LARGE),
        ImageRejection::UnsupportedType => Error::bad_request(CATALOG_IMAGE_UNSUPPORTED),
        _ => Error::bad_request(CATALOG_IMAGE_INVALID),
    }
}

fn decode(input: &CatalogImageInput) -> Result<(Vec<u8>, ImageType)> {
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(input.content.trim())
        .map_err(|_| Error::bad_request(CATALOG_IMAGE_INVALID))?;
    let image_type = check_image(input.mime_type.trim(), &bytes).map_err(rejection)?;
    Ok((bytes, image_type))
}

pub async fn signed_url(storage: &Storage, key: Option<&str>) -> Option<String> {
    let key = key?;
    match image_url(storage, key).await {
        Ok(url) => Some(url),
        Err(error) => {
            tracing::warn!(error = %error, "catalog image url unavailable");
            None
        }
    }
}

pub async fn urls(kernel: &Kernel, target: Target, ids: &[String]) -> HashMap<String, String> {
    if ids.is_empty() {
        return HashMap::new();
    }
    let sql = format!(
        "SELECT {key} AS id, image_key FROM {table} WHERE {key} = ANY($1) AND image_key IS NOT NULL",
        key = target.key_column(),
        table = target.table()
    );
    let rows: Vec<(String, String)> = match sqlx::query_as(&sql).bind(ids).fetch_all(kernel.db.pool()).await {
        Ok(rows) => rows,
        Err(error) => {
            tracing::warn!(error = %error, "catalog image keys unavailable");
            return HashMap::new();
        }
    };
    let mut result = HashMap::new();
    for (id, key) in rows {
        if let Some(url) = signed_url(&kernel.storage, Some(&key)).await {
            result.insert(id, url);
        }
    }
    result
}

async fn current_key(kernel: &Kernel, target: Target, id: &str) -> Result<Option<String>> {
    let sql = format!("SELECT image_key FROM {} WHERE {} = $1", target.table(), target.key_column());
    let found: Option<Option<String>> = sqlx::query_scalar(&sql).bind(id).fetch_optional(kernel.db.pool()).await?;
    found.ok_or_else(|| Error::not_found(CATALOG_IMAGE_NOT_FOUND))
}

async fn store(kernel: &Kernel, actor: &Actor, target: Target, id: &str, key: Option<&str>, action: &str) -> Result<()> {
    let sql = format!("UPDATE {} SET image_key = $2 WHERE {} = $1", target.table(), target.key_column());
    let mut tx = kernel.db.pool().begin().await?;
    sqlx::query(&sql).bind(id).bind(key).execute(&mut *tx).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action,
        resource_type: target.resource(),
        resource_id: id,
        reason: None,
        change: json!({}),
    })
    .await?;
    tx.commit().await?;
    Ok(())
}

pub async fn set(kernel: &Kernel, actor: &Actor, target: Target, id: &str, input: CatalogImageInput) -> Result<CatalogImageView> {
    actor.require_platform(target.permission())?;
    actor.ensure_writable()?;
    let previous = current_key(kernel, target, id).await?;
    let (bytes, image_type) = decode(&input)?;
    let key = upload_global_image(&kernel.storage, ImageFolder::Catalog, &new_id("catalog"), image_type, &bytes)
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    store(kernel, actor, target, id, Some(&key), &format!("{}.image_set", target.resource())).await?;
    if let Some(old) = previous {
        let _ = delete_image(&kernel.storage, &old).await;
    }
    Ok(CatalogImageView { url: signed_url(&kernel.storage, Some(&key)).await })
}

pub async fn remove(kernel: &Kernel, actor: &Actor, target: Target, id: &str) -> Result<CatalogImageView> {
    actor.require_platform(target.permission())?;
    actor.ensure_writable()?;
    let previous = current_key(kernel, target, id).await?;
    store(kernel, actor, target, id, None, &format!("{}.image_removed", target.resource())).await?;
    if let Some(old) = previous {
        let _ = delete_image(&kernel.storage, &old).await;
    }
    Ok(CatalogImageView { url: None })
}
