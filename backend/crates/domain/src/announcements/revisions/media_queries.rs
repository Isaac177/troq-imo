use kernel::error::Result;
use sqlx::{PgPool, Postgres, Transaction};

use super::view::RevisionMediaRow;

const COLUMNS: &str = r#"id, live_media_id, position, is_cover, alt_en, alt_fr, file_name,
    mime_type, size_bytes, status, source_property_media_id, storage_key"#;

pub async fn list(pool: &PgPool, revision_id: &str) -> Result<Vec<RevisionMediaRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM listing_revision_media WHERE revision_id = $1 ORDER BY position, id"
    );
    Ok(sqlx::query_as::<_, RevisionMediaRow>(&sql)
        .bind(revision_id)
        .fetch_all(pool)
        .await?)
}

pub async fn find(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    media_id: &str,
) -> Result<Option<RevisionMediaRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM listing_revision_media WHERE id = $1 AND revision_id = $2 FOR UPDATE"
    );
    Ok(sqlx::query_as::<_, RevisionMediaRow>(&sql)
        .bind(media_id)
        .bind(revision_id)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn count(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<i64> {
    Ok(
        sqlx::query_scalar("SELECT COUNT(*) FROM listing_revision_media WHERE revision_id = $1")
            .bind(revision_id)
            .fetch_one(&mut **tx)
            .await?,
    )
}

pub async fn ready_count(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar(
        "SELECT COUNT(*) FROM listing_revision_media WHERE revision_id = $1 AND status = 'READY' AND storage_key IS NOT NULL",
    )
    .bind(revision_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn next_position(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<i32> {
    Ok(sqlx::query_scalar(
        "SELECT COALESCE(MAX(position), 0) + 1 FROM listing_revision_media WHERE revision_id = $1",
    )
    .bind(revision_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn has_cover(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM listing_revision_media WHERE revision_id = $1 AND is_cover)",
    )
    .bind(revision_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub struct NewRevisionMedia<'a> {
    pub id: &'a str,
    pub revision_id: &'a str,
    pub live_media_id: Option<&'a str>,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: &'a str,
    pub alt_fr: &'a str,
    pub file_name: &'a str,
    pub mime_type: &'a str,
    pub size_bytes: i32,
    pub status: &'a str,
    pub storage_key: Option<&'a str>,
    pub source_property_media_id: Option<&'a str>,
}

pub async fn insert(tx: &mut Transaction<'_, Postgres>, media: NewRevisionMedia<'_>) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO listing_revision_media (id, live_media_id, position, is_cover, alt_en, alt_fr,
           file_name, mime_type, size_bytes, status, storage_key, source_property_media_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)"#,
    )
    .bind(media.id)
    .bind(media.revision_id)
    .bind(media.live_media_id)
    .bind(media.position)
    .bind(media.is_cover)
    .bind(media.alt_en)
    .bind(media.alt_fr)
    .bind(media.file_name)
    .bind(media.mime_type)
    .bind(media.size_bytes)
    .bind(media.status)
    .bind(media.storage_key)
    .bind(media.source_property_media_id)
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
    sqlx::query("UPDATE listing_revision_media SET alt_en = COALESCE($2, alt_en), alt_fr = COALESCE($3, alt_fr) WHERE id = $1")
        .bind(media_id)
        .bind(alt_en)
        .bind(alt_fr)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn clear_covers(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    except: Option<&str>,
) -> Result<()> {
    sqlx::query("UPDATE listing_revision_media SET is_cover = FALSE WHERE revision_id = $1 AND is_cover AND ($2::text IS NULL OR id <> $2)")
        .bind(revision_id)
        .bind(except)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn set_cover(tx: &mut Transaction<'_, Postgres>, media_id: &str) -> Result<()> {
    sqlx::query("UPDATE listing_revision_media SET is_cover = TRUE WHERE id = $1")
        .bind(media_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn promote_first_ready(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
) -> Result<()> {
    sqlx::query(
        "UPDATE listing_revision_media SET is_cover = TRUE WHERE id = (
           SELECT id FROM listing_revision_media WHERE revision_id = $1 AND status = 'READY'
           ORDER BY position, id LIMIT 1
         )",
    )
    .bind(revision_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn positions(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM listing_revision_media WHERE revision_id = $1 ORDER BY position, id",
    )
    .bind(revision_id)
    .fetch_all(&mut **tx)
    .await?)
}

pub async fn apply_positions(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    ids: &[String],
) -> Result<()> {
    sqlx::query(
        "UPDATE listing_revision_media SET position = position + 100000 WHERE revision_id = $1",
    )
    .bind(revision_id)
    .execute(&mut **tx)
    .await?;
    sqlx::query(
        "UPDATE listing_revision_media m SET position = v.ordinality::integer
         FROM unnest($2::text[]) WITH ORDINALITY AS v(id, ordinality)
         WHERE m.id = v.id AND m.revision_id = $1",
    )
    .bind(revision_id)
    .bind(ids.to_vec())
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn delete(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    media_id: &str,
) -> Result<()> {
    sqlx::query("DELETE FROM listing_revision_media WHERE id = $1 AND revision_id = $2")
        .bind(media_id)
        .bind(revision_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn clear_all(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM listing_revision_media WHERE revision_id = $1")
        .bind(revision_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}
