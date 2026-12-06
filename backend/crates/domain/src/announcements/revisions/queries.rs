use kernel::error::Result;
use kernel::ids::new_id;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, Transaction};

use super::view::OfferRevisionRow;
use crate::announcements::messages::{OFFER_REVISION_NOT_FOUND, OFFER_REVISION_VERSION_CONFLICT};
use crate::announcements::listing_content::ListingContent;
use crate::announcements::listing_rows::{write_content, Target};
use crate::announcements::owner_view::OfferOwnerRow;

const COLUMNS: &str = r#"id, record_number, city_id, owner_id, listing_id, status, category_id, listing_type,
    source_locale, price_model, price_cdf, price_max_cdf, price_usd, price_max_usd, price_period, price_unit, region_id,
    ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude, location_precision, hide_address, hide_phone,
    attributes, revision_title(listing_revisions, 'en') AS title_en, revision_title(listing_revisions, 'fr') AS title_fr,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('locale', t.locale, 'title', t.title,
        'description', t.description, 'origin', t.origin) ORDER BY t.locale)
        FROM listing_revision_translations t WHERE t.revision_id = listing_revisions.id), '[]'::jsonb) AS translations,
    proposed_by_user_id, decided_by_user_id, decision_reason_code, decision_guidance, decided_at, submitted_at,
    version, created_at, updated_at,
    (SELECT COUNT(*) FROM listing_revision_media m WHERE m.revision_id = listing_revisions.id AND m.status = 'READY') AS photo_count"#;

pub async fn list(
    pool: &PgPool,
    offer_id: &str,
    page: PageRequest,
) -> Result<(Vec<OfferRevisionRow>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM listing_revisions WHERE listing_id = $1")
        .bind(offer_id)
        .fetch_one(pool)
        .await?;
    let sql = format!(
        "SELECT {COLUMNS} FROM listing_revisions WHERE listing_id = $1 ORDER BY created_at DESC, id LIMIT $2 OFFSET $3"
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
    let sql = format!("SELECT {COLUMNS} FROM listing_revisions WHERE id = $1 AND listing_id = $2");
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
    let sql = format!("SELECT {COLUMNS} FROM listing_revisions WHERE listing_id = $1 AND status = 'PENDING' LIMIT 1 FOR UPDATE");
    Ok(sqlx::query_as::<_, OfferRevisionRow>(&sql)
        .bind(offer_id)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn find_pending(pool: &PgPool, offer_id: &str) -> Result<Option<OfferRevisionRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM listing_revisions WHERE listing_id = $1 AND status = 'PENDING' LIMIT 1"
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
        format!("SELECT {COLUMNS} FROM listing_revisions WHERE id = $1 AND listing_id = $2 FOR UPDATE");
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
    user_id: &str,
) -> Result<String> {
    let id = new_id("orev");
    let city = kernel::city::City::from_code(&offer.city_id)?;
    let issued = kernel::numbering::issue(tx, kernel::numbering::NumberScope::PostRevision, city).await?;
    sqlx::query(
        r#"INSERT INTO listing_revisions (id, city_id, owner_id, listing_id, status, proposed_by_user_id, record_number,
           category_id, listing_type, price_model, price_cdf, price_max_cdf, price_usd, price_max_usd, price_period, price_unit, attributes,
           source_locale, region_id, location, location_precision, hide_address, hide_phone)
           SELECT $1, l.city_id, l.owner_id, l.id, 'PENDING', $2, $3,
                  l.category_id, l.listing_type, l.price_model, l.price_cdf, l.price_max_cdf, l.price_usd, l.price_max_usd, l.price_period, l.price_unit,
                  l.attributes, l.source_locale, l.region_id, l.location, l.location_precision, l.hide_address, l.hide_phone
           FROM listings l WHERE l.id = $4"#,
    )
    .bind(&id)
    .bind(user_id)
    .bind(issued.value)
    .bind(&offer.id)
    .execute(&mut **tx)
    .await?;
    sqlx::query(
        r#"INSERT INTO listing_revision_translations (revision_id, locale, title, description, origin)
           SELECT $1, locale, title, description, origin FROM listing_translations WHERE listing_id = $2"#,
    )
    .bind(&id)
    .bind(&offer.id)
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
        r#"INSERT INTO listing_revision_media (id, revision_id, live_media_id, position, is_cover, alt_en, alt_fr,
           storage_key, file_name, mime_type, size_bytes, status, source_property_media_id)
           SELECT 'orevm-' || substr(md5(random()::text || m.id), 1, 20), $1, m.id, m.position, m.is_cover,
                  m.alt_en, m.alt_fr, m.storage_key, m.file_name, m.mime_type, m.size_bytes, m.status,
                  m.source_property_media_id
           FROM listing_media m WHERE m.listing_id = $2 ORDER BY m.position, m.created_at, m.id"#,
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
    content: &ListingContent,
) -> Result<()> {
    let updated = sqlx::query("UPDATE listing_revisions SET version = version + 1, updated_at = now() WHERE id = $1 AND version = $2")
        .bind(revision_id)
        .bind(expected)
        .execute(&mut **tx)
        .await?;
    if updated.rows_affected() == 0 {
        return Err(kernel::Error::conflict(OFFER_REVISION_VERSION_CONFLICT));
    }
    write_content(tx, Target::Revision, revision_id, content, None).await
}

pub async fn mark_submitted(tx: &mut Transaction<'_, Postgres>, revision_id: &str) -> Result<bool> {
    let updated = sqlx::query(
        "UPDATE listing_revisions SET submitted_at = COALESCE(submitted_at, now()) WHERE id = $1 AND submitted_at IS NULL",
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
    let updated = sqlx::query("UPDATE listing_revisions SET version = version + 1, updated_at = now() WHERE id = $1 AND version = $2")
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
        r#"UPDATE listing_revisions SET status = $2, decided_by_user_id = $3, decision_reason_code = $4,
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
