use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder, Transaction};

use super::owner_view::OfferOwnerRow;
use super::types::OwnerOfferQuery;
use super::validators::{clean_search, escape_like};

pub const COLUMNS: &str = r#"o.id, o.record_number, o.city_id, o.owner_id, o.property_id, o.offer_kind, o.status,
    o.title_en, o.title_fr, o.description_en, o.description_fr, o.price_cdf, o.price_on_request, o.price_period,
    o.area_sqm::float8 AS area_sqm, o.plot_area_sqm::float8 AS plot_area_sqm,
    o.bedrooms, o.bathrooms, o.rooms, o.document_type, o.expires_at, o.published_at, o.paused_at,
    o.removed_at, o.reminder_sent_at, o.moderation_reason_code, o.moderation_guidance, o.version,
    o.created_at, o.updated_at,
    p."nameEn" AS property_name_en, p."nameFr" AS property_name_fr,
    COALESCE(o.property_type, p.property_type) AS property_type,
    COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') AS neighborhood,
    COALESCE(NULLIF(o.address_line, ''), p."addressLine", '') AS address_line,
    COALESCE(o.latitude::float8, p.latitude::float8) AS latitude,
    COALESCE(o.longitude::float8, p.longitude::float8) AS longitude,
    CASE WHEN o.property_id IS NULL THEN o.amenities ELSE p.amenities END AS amenities,
    COALESCE(NULLIF(o.house_rules_en, ''), p."houseRulesEn", '') AS house_rules_en,
    COALESCE(NULLIF(o.house_rules_fr, ''), p."houseRulesFr", '') AS house_rules_fr,
    COALESCE(o.pets_policy, p."petsPolicy") AS pets_policy,
    COALESCE(o.smoking_policy, p."smokingPolicy") AS smoking_policy,
    COALESCE(o.area_sqm::float8, p.area_sqm::float8) AS effective_area_sqm,
    COALESCE(o.plot_area_sqm::float8, p.plot_area_sqm::float8) AS effective_plot_area_sqm,
    COALESCE(o.bedrooms, p.bedrooms) AS effective_bedrooms,
    COALESCE(o.bathrooms, p.bathrooms) AS effective_bathrooms,
    COALESCE(o.rooms, p.rooms) AS effective_rooms,
    COALESCE(o.document_type, p.document_type) AS effective_document_type,
    (SELECT COUNT(*) FROM offer_media m WHERE m.offer_id = o.id AND m.status = 'READY') AS photo_count,
    (SELECT COUNT(*) FROM offer_contact_reveals r WHERE r.offer_id = o.id) AS contact_count,
    conflict.id AS conflicting_offer_id,
    conflict.offer_kind AS conflicting_offer_kind,
    conflict.status AS conflicting_offer_status,
    pending.id AS pending_revision_id,
    pending.version AS pending_revision_version,
    pending.created_at AS pending_revision_created_at"#;

pub(super) const CONFLICT_JOIN: &str = r#" LEFT JOIN LATERAL (
        SELECT b.id, b.offer_kind, b.status FROM offers b
        WHERE b.property_id = o.property_id AND b.id <> o.id AND b.offer_kind <> o.offer_kind
          AND b.status IN ('LIVE', 'PENDING', 'PAUSED')
        ORDER BY CASE b.status WHEN 'LIVE' THEN 0 WHEN 'PENDING' THEN 1 ELSE 2 END, b.updated_at DESC, b.id
        LIMIT 1
    ) conflict ON true
    LEFT JOIN LATERAL (
        SELECT r.id, r.version, r.created_at FROM offer_revisions r
        WHERE r.offer_id = o.id AND r.status = 'PENDING'
        LIMIT 1
    ) pending ON true"#;

pub async fn list(
    pool: &PgPool,
    city: City,
    owner_id: &str,
    query: &OwnerOfferQuery,
    page: PageRequest,
) -> Result<(Vec<OfferOwnerRow>, i64)> {
    let search = clean_search(query.q.as_deref());
    let mut total = QueryBuilder::<Postgres>::new(
        "SELECT COUNT(*) FROM offers o LEFT JOIN stay_properties p ON p.id = o.property_id WHERE o.city_id = ",
    );
    total
        .push_bind(city.code())
        .push(" AND o.owner_id = ")
        .push_bind(owner_id.to_string());
    push_filters(&mut total, query, search);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!(
        "SELECT {COLUMNS} FROM offers o LEFT JOIN stay_properties p ON p.id = o.property_id {CONFLICT_JOIN} WHERE o.city_id = "
    ));
    items
        .push_bind(city.code())
        .push(" AND o.owner_id = ")
        .push_bind(owner_id.to_string());
    push_filters(&mut items, query, search);
    items
        .push(" ORDER BY o.updated_at DESC, o.id LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items
        .build_query_as::<OfferOwnerRow>()
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

fn push_filters(
    builder: &mut QueryBuilder<'_, Postgres>,
    query: &OwnerOfferQuery,
    search: Option<&str>,
) {
    if let Some(status) = query.status.as_deref() {
        builder
            .push(" AND o.status = ")
            .push_bind(status.to_string());
    }
    if let Some(kind) = query.offer_kind.as_deref() {
        builder
            .push(" AND o.offer_kind = ")
            .push_bind(kind.to_string());
    }
    if let Some(property_id) = query.property_id.as_deref() {
        builder
            .push(" AND o.property_id = ")
            .push_bind(property_id.to_string());
    }
    if let Some(text) = search {
        let pattern = format!("%{}%", escape_like(text));
        builder
            .push(" AND (o.title_en ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR o.title_fr ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR p.\"nameEn\" ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR p.\"nameFr\" ILIKE ")
            .push_bind(pattern)
            .push(" ESCAPE '\\')");
    }
}

pub async fn find_owned(
    pool: &PgPool,
    owner_id: &str,
    offer_id: &str,
) -> Result<Option<OfferOwnerRow>> {
    let sql = format!("SELECT {COLUMNS} FROM offers o LEFT JOIN stay_properties p ON p.id = o.property_id {CONFLICT_JOIN} WHERE o.id = $1 AND o.owner_id = $2");
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(offer_id)
        .bind(owner_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn find(pool: &PgPool, offer_id: &str) -> Result<Option<OfferOwnerRow>> {
    let sql = format!("SELECT {COLUMNS} FROM offers o LEFT JOIN stay_properties p ON p.id = o.property_id {CONFLICT_JOIN} WHERE o.id = $1");
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn lock(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
) -> Result<Option<OfferOwnerRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM offers o LEFT JOIN stay_properties p ON p.id = o.property_id {CONFLICT_JOIN} WHERE o.id = $1 FOR UPDATE OF o"
    );
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(offer_id)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn owner_state(pool: &PgPool, owner_id: &str) -> Result<Option<(String, String)>> {
    let row: Option<(String, String)> =
        sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1")
            .bind(owner_id)
            .fetch_optional(pool)
            .await?;
    Ok(row)
}

pub async fn owner_state_tx(
    tx: &mut Transaction<'_, Postgres>,
    owner_id: &str,
) -> Result<Option<(String, String)>> {
    let row: Option<(String, String)> =
        sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1")
            .bind(owner_id)
            .fetch_optional(&mut **tx)
            .await?;
    Ok(row)
}

pub use super::property_record::{property, property_tx};

pub async fn kind_enabled(pool: &PgPool, city: City, kind: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        r#"SELECT EXISTS (SELECT 1 FROM offer_kinds k JOIN city_offer_kinds c ON c.offer_kind = k.code
           WHERE k.code = $1 AND k.active AND c.city_id = $2 AND c.enabled)"#,
    )
    .bind(kind)
    .bind(city.code())
    .fetch_one(pool)
    .await?)
}

pub async fn kind_enabled_tx(
    tx: &mut Transaction<'_, Postgres>,
    city: City,
    kind: &str,
) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        r#"SELECT EXISTS (SELECT 1 FROM offer_kinds k JOIN city_offer_kinds c ON c.offer_kind = k.code
           WHERE k.code = $1 AND k.active AND c.city_id = $2 AND c.enabled)"#,
    )
    .bind(kind)
    .bind(city.code())
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn kind_allowed_for_type(
    pool: &PgPool,
    property_type: Option<&str>,
    kind: &str,
) -> Result<bool> {
    let Some(property_type) = property_type else {
        return Ok(true);
    };
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM property_type_offer_kinds WHERE property_type = $1 AND offer_kind = $2)",
    )
    .bind(property_type)
    .bind(kind)
    .fetch_one(pool)
    .await?)
}

pub async fn kind_allowed_for_type_tx(
    tx: &mut Transaction<'_, Postgres>,
    property_type: &str,
    kind: &str,
) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM property_type_offer_kinds WHERE property_type = $1 AND offer_kind = $2)",
    )
    .bind(property_type)
    .bind(kind)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn has_ready_photo(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM offer_media WHERE offer_id = $1 AND status = 'READY' AND storage_key IS NOT NULL)",
    )
    .bind(offer_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn other_live(
    tx: &mut Transaction<'_, Postgres>,
    property_id: &str,
    kind: &str,
    exclude_id: &str,
) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM offers WHERE property_id = $1 AND offer_kind = $2 AND status = 'LIVE' AND id <> $3)",
    )
    .bind(property_id)
    .bind(kind)
    .bind(exclude_id)
    .fetch_one(&mut **tx)
    .await?)
}
