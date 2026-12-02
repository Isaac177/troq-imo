use kernel::city::City;
use kernel::error::Result;
use sqlx::PgPool;

use super::media_view::OfferPhotoRow;

pub async fn photos(pool: &PgPool, offer_id: &str) -> Result<Vec<OfferPhotoRow>> {
    Ok(sqlx::query_as::<_, OfferPhotoRow>(
        r#"SELECT id, position, is_cover, alt_en, alt_fr, storage_key, width, height, derivatives FROM listing_media
           WHERE listing_id = $1 AND status = 'READY' AND processing_status <> 'FAILED' AND storage_key IS NOT NULL
           ORDER BY is_cover DESC, position, created_at, id LIMIT 100"#,
    )
    .bind(offer_id)
    .fetch_all(pool)
    .await?)
}

pub async fn cover_rows(
    pool: &PgPool,
    city: City,
    offer_ids: &[String],
) -> Result<Vec<(String, Option<String>, serde_json::Value)>> {
    if offer_ids.is_empty() {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_as::<_, (String, Option<String>, serde_json::Value)>(
        r#"SELECT DISTINCT ON (m.listing_id) m.listing_id, m.storage_key, m.derivatives FROM listing_media m
           JOIN listings o ON o.id = m.listing_id AND o.city_id = $1
           WHERE m.listing_id = ANY($2) AND m.status = 'READY' AND m.processing_status <> 'FAILED'
             AND m.storage_key IS NOT NULL
           ORDER BY m.listing_id, m.is_cover DESC, m.position, m.id"#,
    )
    .bind(city.code())
    .bind(offer_ids.to_vec())
    .fetch_all(pool)
    .await?)
}

pub async fn owner_whatsapp(pool: &PgPool, offer_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar::<_, Option<String>>(
        "SELECT h.whatsapp_number FROM listings o JOIN owners h ON h.id = o.owner_id WHERE o.id = $1",
    )
    .bind(offer_id)
    .fetch_optional(pool)
    .await?
    .flatten())
}
