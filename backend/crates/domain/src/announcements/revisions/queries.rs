use kernel::error::Result;
use kernel::ids::new_id;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, Transaction};

use super::view::OfferRevisionRow;
use crate::announcements::messages::{OFFER_REVISION_NOT_FOUND, OFFER_REVISION_VERSION_CONFLICT};
use crate::announcements::owner_view::OfferOwnerRow;
use crate::announcements::proposal::OfferContent;
use crate::announcements::standalone_queries;
use super::scope::RevisionScope;

const COLUMNS: &str = r#"id, owner_id, offer_id, status, title_en, title_fr, description_en,
    description_fr, price_cdf, price_on_request, price_period, area_sqm::float8 AS area_sqm,
    plot_area_sqm::float8 AS plot_area_sqm, bedrooms, bathrooms, rooms, document_type,
    offer_kind, property_type, neighborhood, address_line, latitude::float8 AS latitude,
    longitude::float8 AS longitude, amenities, house_rules_en, house_rules_fr, pets_policy, smoking_policy,
    proposed_by_user_id, decided_by_user_id, decision_reason_code, decision_guidance, decided_at, submitted_at,
    version, created_at, updated_at,
    (SELECT COUNT(*) FROM offer_revision_media m WHERE m.revision_id = offer_revisions.id AND m.status = 'READY') AS photo_count"#;

pub async fn list(
    pool: &PgPool,
    offer_id: &str,
    page: PageRequest,
) -> Result<(Vec<OfferRevisionRow>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM offer_revisions WHERE offer_id = $1")
        .bind(offer_id)
        .fetch_one(pool)
        .await?;
    let sql = format!(
        "SELECT {COLUMNS} FROM offer_revisions WHERE offer_id = $1 ORDER BY created_at DESC, id LIMIT $2 OFFSET $3"
    );
    let rows = sqlx::query_as::<_, OfferRevisionRow>(&sql)
        .bind(offer_id)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn find(
    pool: &PgPool,
    offer_id: &str,
    revision_id: &str,
) -> Result<Option<OfferRevisionRow>> {
    let sql = format!("SELECT {COLUMNS} FROM offer_revisions WHERE id = $1 AND offer_id = $2");
    Ok(sqlx::query_as::<_, OfferRevisionRow>(&sql)
        .bind(revision_id)
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn find_pending_tx(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
) -> Result<Option<OfferRevisionRow>> {
    let sql = format!("SELECT {COLUMNS} FROM offer_revisions WHERE offer_id = $1 AND status = 'PENDING' LIMIT 1 FOR UPDATE");
    Ok(sqlx::query_as::<_, OfferRevisionRow>(&sql)
        .bind(offer_id)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn find_pending(pool: &PgPool, offer_id: &str) -> Result<Option<OfferRevisionRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM offer_revisions WHERE offer_id = $1 AND status = 'PENDING' LIMIT 1"
    );
    Ok(sqlx::query_as::<_, OfferRevisionRow>(&sql)
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn lock(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    revision_id: &str,
) -> Result<OfferRevisionRow> {
    let sql =
        format!("SELECT {COLUMNS} FROM offer_revisions WHERE id = $1 AND offer_id = $2 FOR UPDATE");
    sqlx::query_as::<_, OfferRevisionRow>(&sql)
        .bind(revision_id)
        .bind(offer_id)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| kernel::Error::not_found(OFFER_REVISION_NOT_FOUND))
}

pub async fn insert(
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    content: &OfferContent,
    user_id: &str,
) -> Result<String> {
    let id = new_id("orev");
    let features = standalone_queries::stored_features(tx, &offer.id).await?;
    let city = kernel::city::City::from_code(&offer.city_id)?;
    let issued = kernel::numbering::issue(tx, kernel::numbering::NumberScope::PostRevision, city).await?;
    sqlx::query(
        r#"INSERT INTO offer_revisions (id, city_id, owner_id, offer_id, status, title_en, title_fr,
           description_en, description_fr, price_cdf, price_on_request, price_period, area_sqm, plot_area_sqm,
           bedrooms, bathrooms, rooms, document_type, proposed_by_user_id,
           offer_kind, property_type, neighborhood, address_line, latitude, longitude, amenities,
           house_rules_en, house_rules_fr, pets_policy, smoking_policy, record_number)
           VALUES ($1, $2, $3, $4, 'PENDING', $5, $6, $7, $8, $9, $10, $11, $12::float8, $13::float8,
                   $14::smallint, $15::smallint, $16::smallint, $17, $18,
                   $19, $20, $21, $22, $23::float8, $24::float8, $25, $26, $27, $28, $29, $30)"#,
    )
    .bind(&id)
    .bind(&offer.city_id)
    .bind(&offer.owner_id)
    .bind(&offer.id)
    .bind(&content.title_en)
    .bind(&content.title_fr)
    .bind(&content.description_en)
    .bind(&content.description_fr)
    .bind(content.price_cdf)
    .bind(content.price_on_request)
    .bind(&offer.price_period)
    .bind(content.area_sqm)
    .bind(content.plot_area_sqm)
    .bind(content.bedrooms)
    .bind(content.bathrooms)
    .bind(content.rooms)
    .bind(content.document_type.as_deref())
    .bind(user_id)
    .bind(&offer.offer_kind)
    .bind(features.property_type.as_deref())
    .bind(&features.neighborhood)
    .bind(&features.address_line)
    .bind(features.latitude())
    .bind(features.longitude())
    .bind(features.amenities_json())
    .bind(&features.house_rules_en)
    .bind(&features.house_rules_fr)
    .bind(features.pets_policy.as_deref())
    .bind(features.smoking_policy.as_deref())
    .bind(issued.value)
    .execute(&mut **tx)
    .await?;
    Ok(id)
}

pub async fn copy_live_media(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    offer_id: &str,
) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO offer_revision_media (id, revision_id, live_media_id, position, is_cover, alt_en, alt_fr,
           storage_key, file_name, mime_type, size_bytes, status, source_property_media_id)
           SELECT 'orevm-' || substr(md5(random()::text || m.id), 1, 20), $1, m.id, m.position, m.is_cover,
                  m.alt_en, m.alt_fr, m.storage_key, m.file_name, m.mime_type, m.size_bytes, m.status,
                  m.source_property_media_id
           FROM offer_media m WHERE m.offer_id = $2 ORDER BY m.position, m.created_at, m.id"#,
    )
    .bind(revision_id)
    .bind(offer_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn update_content(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    expected: i32,
    content: &OfferContent,
    scope: &RevisionScope,
) -> Result<()> {
    let features = &scope.features;
    let updated = sqlx::query(
        r#"UPDATE offer_revisions SET title_en = $3, title_fr = $4, description_en = $5, description_fr = $6,
           price_cdf = $7, price_on_request = $8, area_sqm = $9::float8, plot_area_sqm = $10::float8,
           bedrooms = $11::smallint, bathrooms = $12::smallint, rooms = $13::smallint, document_type = $14,
           offer_kind = $15, price_period = $16, property_type = $17, neighborhood = $18, address_line = $19,
           latitude = $20::float8, longitude = $21::float8, amenities = $22, house_rules_en = $23,
           house_rules_fr = $24, pets_policy = $25, smoking_policy = $26,
           version = version + 1, updated_at = now()
           WHERE id = $1 AND version = $2"#,
    )
    .bind(revision_id)
    .bind(expected)
    .bind(&content.title_en)
    .bind(&content.title_fr)
    .bind(&content.description_en)
    .bind(&content.description_fr)
    .bind(content.price_cdf)
    .bind(content.price_on_request)
    .bind(content.area_sqm)
    .bind(content.plot_area_sqm)
    .bind(content.bedrooms)
    .bind(content.bathrooms)
    .bind(content.rooms)
    .bind(content.document_type.as_deref())
    .bind(&scope.offer_kind)
    .bind(scope.period())
    .bind(features.property_type.as_deref())
    .bind(&features.neighborhood)
    .bind(&features.address_line)
    .bind(features.latitude())
    .bind(features.longitude())
    .bind(scope.amenities_json())
    .bind(&features.house_rules_en)
    .bind(&features.house_rules_fr)
    .bind(features.pets_policy.as_deref())
    .bind(features.smoking_policy.as_deref())
    .execute(&mut **tx)
    .await?;
    if updated.rows_affected() == 0 {
        return Err(kernel::Error::conflict(OFFER_REVISION_VERSION_CONFLICT));
    }
    Ok(())
}

pub async fn mark_submitted(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<bool> {
    let updated = sqlx::query(
        "UPDATE offer_revisions SET submitted_at = COALESCE(submitted_at, now()) WHERE id = $1 AND submitted_at IS NULL",
    )
    .bind(revision_id)
    .execute(&mut **tx)
    .await?;
    Ok(updated.rows_affected() == 1)
}

pub async fn bump(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    expected: i32,
) -> Result<()> {
    let updated = sqlx::query("UPDATE offer_revisions SET version = version + 1, updated_at = now() WHERE id = $1 AND version = $2")
        .bind(revision_id)
        .bind(expected)
        .execute(&mut **tx)
        .await?;
    if updated.rows_affected() == 0 {
        return Err(kernel::Error::conflict(OFFER_REVISION_VERSION_CONFLICT));
    }
    Ok(())
}

pub async fn decide(
    tx: &mut Transaction<'_, Postgres>,
    revision_id: &str,
    status: &str,
    user_id: &str,
    reason: Option<&str>,
    guidance: Option<&str>,
) -> Result<()> {
    sqlx::query(
        r#"UPDATE offer_revisions SET status = $2, decided_by_user_id = $3, decision_reason_code = $4,
           decision_guidance = $5, decided_at = now(), version = version + 1, updated_at = now()
           WHERE id = $1 AND status = 'PENDING'"#,
    )
    .bind(revision_id)
    .bind(status)
    .bind(user_id)
    .bind(reason)
    .bind(guidance)
    .execute(&mut **tx)
    .await?;
    Ok(())
}
