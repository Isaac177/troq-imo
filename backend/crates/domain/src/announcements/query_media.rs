use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::{PgPool, Postgres, Transaction};

use super::media_view::OfferMediaRow;

const COLUMNS: &str = "id, listing_id, position, is_cover, alt_en, alt_fr, file_name, mime_type, size_bytes, status, created_at, storage_key, public_key, width, height, derivatives, processing_status";

pub async fn list(
    pool: &PgPool,
    offer_id: &str,
    page: PageRequest,
) -> Result<(Vec<OfferMediaRow>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM listing_media WHERE listing_id = $1")
        .bind(offer_id)
        .fetch_one(pool)
        .await?;
    let sql = format!(
        "SELECT {COLUMNS} FROM listing_media WHERE listing_id = $1 ORDER BY position, created_at, id LIMIT $2 OFFSET $3"
    );
    let rows = sqlx::query_as::<_, OfferMediaRow>(&sql)
        .bind(offer_id)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn all(pool: &PgPool, offer_id: &str) -> Result<Vec<OfferMediaRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM listing_media WHERE listing_id = $1 ORDER BY position, created_at, id"
    );
    Ok(sqlx::query_as::<_, OfferMediaRow>(&sql)
        .bind(offer_id)
        .fetch_all(pool)
        .await?)
}

pub async fn find(pool: &PgPool, offer_id: &str, media_id: &str) -> Result<Option<OfferMediaRow>> {
    let sql = format!("SELECT {COLUMNS} FROM listing_media WHERE id = $1 AND listing_id = $2");
    Ok(sqlx::query_as::<_, OfferMediaRow>(&sql)
        .bind(media_id)
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn find_tx(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    media_id: &str,
) -> Result<Option<OfferMediaRow>> {
    let sql =
        format!("SELECT {COLUMNS} FROM listing_media WHERE id = $1 AND listing_id = $2 FOR UPDATE");
    Ok(sqlx::query_as::<_, OfferMediaRow>(&sql)
        .bind(media_id)
        .bind(offer_id)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn count(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<i64> {
    Ok(
        sqlx::query_scalar("SELECT COUNT(*) FROM listing_media WHERE listing_id = $1")
            .bind(offer_id)
            .fetch_one(&mut **tx)
            .await?,
    )
}

pub fn clamp_position(position: i32, length: usize) -> usize {
    let last = length.saturating_sub(1);
    usize::try_from(position.max(1) - 1)
        .unwrap_or(last)
        .min(last)
}

pub async fn next_position(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<i32> {
    Ok(sqlx::query_scalar(
        "SELECT COALESCE(MAX(position), 0) + 1 FROM listing_media WHERE listing_id = $1",
    )
    .bind(offer_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn has_cover(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM listing_media WHERE listing_id = $1 AND is_cover)",
    )
    .bind(offer_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub struct NewOfferMedia<'a> {
    pub id: &'a str,
    pub offer_id: &'a str,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: &'a str,
    pub alt_fr: &'a str,
    pub file_name: &'a str,
    pub mime_type: &'a str,
    pub size_bytes: i32,
    pub storage_key: Option<&'a str>,
    pub status: &'a str,
    pub public_key: Option<&'a str>,
    pub width: Option<i32>,
    pub height: Option<i32>,
    pub derivatives: &'a Value,
    pub processing_status: &'a str,
    pub content_hash: Option<&'a str>,
}

pub async fn insert(tx: &mut Transaction<'_, Postgres>, media: NewOfferMedia<'_>) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO listing_media (id, listing_id, position, is_cover, alt_en, alt_fr, file_name, mime_type, size_bytes, storage_key, status,
               public_key, width, height, derivatives, processing_status, content_hash)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)"#,
    )
    .bind(media.id)
    .bind(media.offer_id)
    .bind(media.position)
    .bind(media.is_cover)
    .bind(media.alt_en)
    .bind(media.alt_fr)
    .bind(media.file_name)
    .bind(media.mime_type)
    .bind(media.size_bytes)
    .bind(media.storage_key)
    .bind(media.status)
    .bind(media.public_key)
    .bind(media.width)
    .bind(media.height)
    .bind(media.derivatives)
    .bind(media.processing_status)
    .bind(media.content_hash)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn update_alt(
    tx: &mut Transaction<'_, Postgres>,
    media_id: &str,
    alt_en: Option<&str>,
    alt_fr: Option<&str>,
) -> Result<()> {
    sqlx::query("UPDATE listing_media SET alt_en = COALESCE($2, alt_en), alt_fr = COALESCE($3, alt_fr) WHERE id = $1")
        .bind(media_id)
        .bind(alt_en)
        .bind(alt_fr)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn clear_covers(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    keep: Option<&str>,
) -> Result<()> {
    sqlx::query("UPDATE listing_media SET is_cover = FALSE WHERE listing_id = $1 AND is_cover AND ($2::text IS NULL OR id <> $2)")
        .bind(offer_id)
        .bind(keep)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn set_cover(tx: &mut Transaction<'_, Postgres>, media_id: &str) -> Result<()> {
    sqlx::query("UPDATE listing_media SET is_cover = TRUE WHERE id = $1")
        .bind(media_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn delete(tx: &mut Transaction<'_, Postgres>, media_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM listing_media WHERE id = $1")
        .bind(media_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn positions(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM listing_media WHERE listing_id = $1 ORDER BY position, created_at, id",
    )
    .bind(offer_id)
    .fetch_all(&mut **tx)
    .await?)
}

pub async fn apply_positions(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    ids: &[String],
) -> Result<()> {
    sqlx::query("UPDATE listing_media SET position = position + 100000 WHERE listing_id = $1")
        .bind(offer_id)
        .execute(&mut **tx)
        .await?;
    sqlx::query(
        "UPDATE listing_media m SET position = v.ordinality::integer
         FROM unnest($2::text[]) WITH ORDINALITY AS v(id, ordinality)
         WHERE m.id = v.id AND m.listing_id = $1",
    )
    .bind(offer_id)
    .bind(ids.to_vec())
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn promote_first_ready(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<()> {
    sqlx::query(
        "UPDATE listing_media SET is_cover = TRUE WHERE id = (
           SELECT id FROM listing_media WHERE listing_id = $1 AND status = 'READY' ORDER BY position, created_at, id LIMIT 1
         ) AND NOT EXISTS (SELECT 1 FROM listing_media WHERE listing_id = $1 AND is_cover)",
    )
    .bind(offer_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn bump_offer(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    expected_version: i32,
) -> Result<bool> {
    let result = sqlx::query("UPDATE listings SET version = version + 1, updated_at = now() WHERE id = $1 AND version = $2")
        .bind(offer_id)
        .bind(expected_version)
        .execute(&mut **tx)
        .await?;
    Ok(result.rows_affected() == 1)
}
