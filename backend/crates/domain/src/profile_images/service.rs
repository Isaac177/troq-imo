use base64::Engine;
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::permissions::names::OWNERS_SETTINGS;
use kernel::storage::Storage;
use serde_json::json;

use super::messages::{
    PROFILE_IMAGE_INVALID, PROFILE_IMAGE_OWNER_NOT_FOUND, PROFILE_IMAGE_TOO_LARGE, PROFILE_IMAGE_UNSUPPORTED,
};
use super::types::{ImageView, SetImageInput};
use crate::properties::media::{check_image, delete_image, image_url, upload_image, ImageFolder, ImageRejection};

pub async fn url(storage: &Storage, key: Option<&str>) -> Option<String> {
    let key = key?;
    match image_url(storage, key).await {
        Ok(url) => Some(url),
        Err(error) => {
            tracing::warn!(error = %error, "profile image url unavailable");
            None
        }
    }
}

fn rejection(reason: ImageRejection) -> Error {
    match reason {
        ImageRejection::TooLarge => Error::bad_request(PROFILE_IMAGE_TOO_LARGE),
        ImageRejection::UnsupportedType => Error::bad_request(PROFILE_IMAGE_UNSUPPORTED),
        _ => Error::bad_request(PROFILE_IMAGE_INVALID),
    }
}

fn decode(input: &SetImageInput) -> Result<(Vec<u8>, crate::properties::media::ImageType)> {
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(input.content.trim())
        .map_err(|_| Error::bad_request(PROFILE_IMAGE_INVALID))?;
    let image_type = check_image(input.mime_type.trim(), &bytes).map_err(rejection)?;
    Ok((bytes, image_type))
}

pub async fn user_avatar_url(kernel: &Kernel, user_id: &str) -> Option<String> {
    let key: Option<String> = sqlx::query_scalar("SELECT avatar_key FROM identity_users WHERE id = $1")
        .bind(user_id)
        .fetch_optional(kernel.db.pool())
        .await
        .ok()
        .flatten()
        .flatten();
    url(&kernel.storage, key.as_deref()).await
}

pub async fn owner_logo_url(kernel: &Kernel, owner_id: &str) -> Option<String> {
    let key: Option<String> = sqlx::query_scalar("SELECT logo_key FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(kernel.db.pool())
        .await
        .ok()
        .flatten()
        .flatten();
    url(&kernel.storage, key.as_deref()).await
}

pub async fn set_user_avatar(kernel: &Kernel, actor: &Actor, input: SetImageInput) -> Result<ImageView> {
    actor.ensure_writable()?;
    let (bytes, image_type) = decode(&input)?;
    let user_id = actor.user_id().as_str();
    let id = new_id("avatar");
    let key = upload_image(&kernel.storage, actor.city, ImageFolder::Avatar, &id, image_type, &bytes)
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    let previous: Option<String> = sqlx::query_scalar("SELECT avatar_key FROM identity_users WHERE id = $1 AND status = 'ACTIVE'")
        .bind(user_id)
        .fetch_optional(kernel.db.pool())
        .await?
        .flatten();
    sqlx::query("UPDATE identity_users SET avatar_key = $2, avatar_updated_at = now()  WHERE id = $1 AND status = 'ACTIVE'")
        .bind(user_id)
        .bind(&key)
        .execute(kernel.db.pool())
        .await?;
    if let Some(old) = previous {
        let _ = delete_image(&kernel.storage, &old).await;
    }
    Ok(ImageView { url: url(&kernel.storage, Some(&key)).await })
}

pub async fn remove_user_avatar(kernel: &Kernel, actor: &Actor) -> Result<ImageView> {
    actor.ensure_writable()?;
    let user_id = actor.user_id().as_str();
    let previous: Option<String> = sqlx::query_scalar("SELECT avatar_key FROM identity_users WHERE id = $1")
        .bind(user_id)
        .fetch_optional(kernel.db.pool())
        .await?
        .flatten();
    sqlx::query("UPDATE identity_users SET avatar_key = NULL, avatar_updated_at = now()  WHERE id = $1")
        .bind(user_id)
        .execute(kernel.db.pool())
        .await?;
    if let Some(old) = previous {
        let _ = delete_image(&kernel.storage, &old).await;
    }
    Ok(ImageView { url: None })
}

async fn ensure_owner(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(PROFILE_IMAGE_OWNER_NOT_FOUND));
    }
    actor.require_scoped(OWNERS_SETTINGS, Some(owner_id), None)?;
    let found: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1 AND city_id = $2 AND status = 'ACTIVE')")
        .bind(owner_id)
        .bind(actor.city.code())
        .fetch_one(kernel.db.pool())
        .await?;
    if found { Ok(()) } else { Err(Error::not_found(PROFILE_IMAGE_OWNER_NOT_FOUND)) }
}

pub async fn set_owner_logo(kernel: &Kernel, actor: &Actor, owner_id: &str, input: SetImageInput) -> Result<ImageView> {
    actor.ensure_writable()?;
    ensure_owner(kernel, actor, owner_id).await?;
    let (bytes, image_type) = decode(&input)?;
    let id = new_id("logo");
    let key = upload_image(&kernel.storage, actor.city, ImageFolder::Logo, &id, image_type, &bytes)
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    let previous: Option<String> = sqlx::query_scalar("SELECT logo_key FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(kernel.db.pool())
        .await?
        .flatten();
    let mut tx = kernel.db.pool().begin().await?;
    sqlx::query("UPDATE owners SET logo_key = $2, logo_updated_at = now() WHERE id = $1")
        .bind(owner_id)
        .bind(&key)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.logo_updated",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({}),
    })
    .await?;
    tx.commit().await?;
    if let Some(old) = previous {
        let _ = delete_image(&kernel.storage, &old).await;
    }
    Ok(ImageView { url: url(&kernel.storage, Some(&key)).await })
}

pub async fn remove_owner_logo(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<ImageView> {
    actor.ensure_writable()?;
    ensure_owner(kernel, actor, owner_id).await?;
    let previous: Option<String> = sqlx::query_scalar("SELECT logo_key FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(kernel.db.pool())
        .await?
        .flatten();
    sqlx::query("UPDATE owners SET logo_key = NULL, logo_updated_at = now() WHERE id = $1")
        .bind(owner_id)
        .execute(kernel.db.pool())
        .await?;
    if let Some(old) = previous {
        let _ = delete_image(&kernel.storage, &old).await;
    }
    Ok(ImageView { url: None })
}
