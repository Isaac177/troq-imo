use kernel::city::City;
use kernel::error::Result;
use sqlx::PgPool;

use super::media_view::OfferPhotoRow;

pub(super) const FROM_SQL: &str = r#" FROM listings o
    LEFT JOIN stay_properties p ON p.id = o.property_id AND p.city_id = o.city_id AND p."operatorId" = o.owner_id
    JOIN owners h ON h.id = o.owner_id
    LEFT JOIN offer_search s ON s.listing_id = o.id
    JOIN offer_kinds k ON k.code = o.offer_kind
    JOIN city_offer_kinds ck ON ck.offer_kind = o.offer_kind AND ck.city_id = o.city_id
    WHERE o.city_id = "#;

pub(super) const VISIBLE_SQL: &str = " AND o.status = 'LIVE' AND o.offer_kind IN ('sale', 'rent_long') AND k.active AND ck.enabled AND h.status = 'ACTIVE' AND (o.property_id IS NULL OR p.id IS NOT NULL) AND (p.status IS NULL OR p.status NOT IN ('SUSPENDED', 'ARCHIVED'))";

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

pub async fn property_type_active(pool: &PgPool, code: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM property_types WHERE code = $1 AND active)",
    )
    .bind(code)
    .fetch_one(pool)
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

pub async fn amenities(
    pool: &PgPool,
    codes: &[String],
) -> Result<Vec<super::public_view::PublicAmenityView>> {
    if codes.is_empty() {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_as::<_, super::public_view::PublicAmenityView>(
        r#"SELECT a.code, a."nameEn" AS name_en, a."nameFr" AS name_fr, g.code AS group_code,
                  g."nameEn" AS group_name_en, g."nameFr" AS group_name_fr, a.icon
           FROM property_amenities a
           JOIN property_amenity_groups g ON g.id = a.group_id
           WHERE a.code = ANY($1)
           ORDER BY g.sort_order, a.sort_order, a.code"#,
    )
    .bind(codes.to_vec())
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
