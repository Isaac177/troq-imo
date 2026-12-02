use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::storage::Visibility;

use super::media_derivatives::{public_key_stem, FAILED, READY};
use super::media_image::detect;
use super::media_publish::{derive_and_store, format_of, DeriveError};

#[derive(sqlx::FromRow)]
struct Pending {
    id: String,
    listing_id: String,
    storage_key: String,
    public_key: Option<String>,
    mime_type: String,
}

async fn mark_failed(kernel: &Kernel, id: &str) {
    let result = sqlx::query("UPDATE listing_media SET processing_status = $2 WHERE id = $1 AND processing_status = 'PROCESSING'")
        .bind(id)
        .bind(FAILED)
        .execute(kernel.db.pool())
        .await;
    if let Err(error) = result {
        tracing::warn!(media_id = id, error = %error, "listing media could not be marked failed");
    }
}

async fn process_row(kernel: &Kernel, row: Pending) -> Result<bool> {
    let Some(format) = format_of(&row.mime_type) else {
        mark_failed(kernel, &row.id).await;
        return Ok(false);
    };
    let content = match kernel.storage.get_bytes(Visibility::Private, &row.storage_key).await {
        Ok(bytes) => bytes.to_vec(),
        Err(error) => {
            tracing::warn!(media_id = row.id, error = %error, "listing media original unavailable");
            return Ok(false);
        }
    };
    if detect(&row.mime_type, &content).is_err() {
        mark_failed(kernel, &row.id).await;
        return Ok(false);
    }
    let Some(public_key) = row.public_key.clone().or_else(|| public_key_stem(&row.storage_key, &row.listing_id)) else {
        mark_failed(kernel, &row.id).await;
        return Ok(false);
    };
    let stored = match derive_and_store(&kernel.storage, &public_key, content, format).await {
        Ok(stored) => stored,
        Err(DeriveError::Media(_)) => {
            mark_failed(kernel, &row.id).await;
            return Ok(false);
        }
        Err(_) => return Ok(false),
    };
    let updated = sqlx::query(
        r#"UPDATE listing_media
           SET width = $2, height = $3, derivatives = $4, content_hash = $5, public_key = $6, processing_status = $7
           WHERE id = $1 AND processing_status = 'PROCESSING'"#,
    )
    .bind(&row.id)
    .bind(stored.width)
    .bind(stored.height)
    .bind(stored.derivatives.to_value())
    .bind(&stored.content_hash)
    .bind(&public_key)
    .bind(READY)
    .execute(kernel.db.pool())
    .await?;
    Ok(updated.rows_affected() > 0)
}

async fn run(kernel: &Kernel, listing_id: Option<&str>, batch: i64) -> Result<usize> {
    let rows = sqlx::query_as::<_, Pending>(
        r#"SELECT id, listing_id, storage_key, public_key, mime_type FROM listing_media
           WHERE processing_status = 'PROCESSING' AND storage_key IS NOT NULL AND ($1::text IS NULL OR listing_id = $1)
           ORDER BY created_at, id LIMIT $2"#,
    )
    .bind(listing_id)
    .bind(batch)
    .fetch_all(kernel.db.pool())
    .await?;
    let mut done = 0;
    for row in rows {
        if process_row(kernel, row).await? {
            done += 1;
        }
    }
    Ok(done)
}

pub async fn process_listing(kernel: &Kernel, listing_id: &str) {
    if let Err(error) = run(kernel, Some(listing_id), 50).await {
        tracing::warn!(listing_id, error = %error, "listing media processing failed");
    }
}

pub async fn process_pending(kernel: &Kernel, batch: i64) -> Result<usize> {
    run(kernel, None, batch).await
}
