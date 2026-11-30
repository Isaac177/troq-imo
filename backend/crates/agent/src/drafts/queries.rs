use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::PgPool;

use super::types::{DraftPhotoRow, DraftRow, DraftSummaryRow};

pub async fn find(pool: &PgPool, city: &str, user_id: &str, draft_id: &str) -> Result<Option<DraftRow>> {
    Ok(sqlx::query_as::<_, DraftRow>("SELECT id, owner_id, form, updated_at FROM property_drafts WHERE id = $1 AND city_id = $2 AND user_id = $3")
        .bind(draft_id)
        .bind(city)
        .bind(user_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn insert(pool: &PgPool, id: &str, city: &str, owner_id: &str, user_id: &str, form: &Value) -> Result<()> {
    sqlx::query("INSERT INTO property_drafts (id, city_id, owner_id, user_id, form) VALUES ($1, $2, $3, $4, $5)")
        .bind(id)
        .bind(city)
        .bind(owner_id)
        .bind(user_id)
        .bind(form)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn update_form(pool: &PgPool, draft_id: &str, form: &Value) -> Result<()> {
    sqlx::query("UPDATE property_drafts SET form = $2, version = version + 1, updated_at = now() WHERE id = $1").bind(draft_id).bind(form).execute(pool).await?;
    Ok(())
}

pub async fn touch(pool: &PgPool, draft_id: &str) -> Result<()> {
    sqlx::query("UPDATE property_drafts SET updated_at = now() WHERE id = $1").bind(draft_id).execute(pool).await?;
    Ok(())
}

pub async fn photos(pool: &PgPool, draft_id: &str) -> Result<Vec<DraftPhotoRow>> {
    Ok(sqlx::query_as::<_, DraftPhotoRow>("SELECT id, file_name, mime_type, size_bytes, storage_key FROM property_draft_photos WHERE draft_id = $1 ORDER BY position, created_at")
        .bind(draft_id)
        .fetch_all(pool)
        .await?)
}

pub async fn photo_count(pool: &PgPool, draft_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM property_draft_photos WHERE draft_id = $1").bind(draft_id).fetch_one(pool).await?)
}

pub async fn insert_photo(pool: &PgPool, draft_id: &str, id: &str, file_name: &str, mime_type: &str, size_bytes: i32, storage_key: &str) -> Result<()> {
    sqlx::query(
        "INSERT INTO property_draft_photos (id, draft_id, position, file_name, mime_type, size_bytes, storage_key)
         VALUES ($1, $2, (SELECT COALESCE(MAX(position), -1) + 1 FROM property_draft_photos WHERE draft_id = $2), $3, $4, $5, $6)",
    )
    .bind(id)
    .bind(draft_id)
    .bind(file_name)
    .bind(mime_type)
    .bind(size_bytes)
    .bind(storage_key)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn find_photo(pool: &PgPool, city: &str, user_id: &str, photo_id: &str) -> Result<Option<DraftPhotoRow>> {
    Ok(sqlx::query_as::<_, DraftPhotoRow>(
        "SELECT p.id, p.file_name, p.mime_type, p.size_bytes, p.storage_key FROM property_draft_photos p JOIN property_drafts d ON d.id = p.draft_id
         WHERE p.id = $1 AND d.city_id = $2 AND d.user_id = $3",
    )
    .bind(photo_id)
    .bind(city)
    .bind(user_id)
    .fetch_optional(pool)
    .await?)
}

pub async fn delete_photo(pool: &PgPool, photo_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM property_draft_photos WHERE id = $1").bind(photo_id).execute(pool).await?;
    Ok(())
}

pub async fn delete_draft(pool: &PgPool, draft_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM property_drafts WHERE id = $1").bind(draft_id).execute(pool).await?;
    Ok(())
}

const LIST_SCOPE: &str = "FROM property_drafts d
    JOIN owners o ON o.id = d.owner_id AND o.status = 'ACTIVE'
    JOIN owner_members m ON m.owner_id = d.owner_id AND m.user_id = d.user_id AND m.status = 'ACTIVE'
    WHERE d.city_id = $1 AND d.user_id = $2";

pub async fn list(pool: &PgPool, city: &str, user_id: &str, page: PageRequest) -> Result<(Vec<DraftSummaryRow>, i64)> {
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) {LIST_SCOPE}")).bind(city).bind(user_id).fetch_one(pool).await?;
    let sql = format!(
        "SELECT d.id, d.owner_id, o.display_name AS owner_name, d.form, d.updated_at,
            (SELECT COUNT(*) FROM property_draft_photos p WHERE p.draft_id = d.id) AS photo_count,
            (SELECT p.storage_key FROM property_draft_photos p WHERE p.draft_id = d.id ORDER BY p.position, p.created_at LIMIT 1) AS cover_key
         {LIST_SCOPE} ORDER BY d.updated_at DESC, d.id LIMIT $3 OFFSET $4"
    );
    let rows = sqlx::query_as::<_, DraftSummaryRow>(&sql).bind(city).bind(user_id).bind(page.limit()).bind(page.offset()).fetch_all(pool).await?;
    Ok((rows, total))
}
