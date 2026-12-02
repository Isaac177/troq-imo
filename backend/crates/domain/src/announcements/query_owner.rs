use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder, Transaction};

use super::kind_conflict::kind_sql;
use super::owner_view::OfferOwnerRow;
use super::types::OwnerOfferQuery;
use super::validators::{clean_search, escape_like};

pub const COLUMNS: &str = r#"o.id, o.record_number, o.city_id, o.owner_id, o.property_id, o.status,
    o.category_id, c.path AS category_path, o.listing_type, o.source_locale, o.price_model, o.price_cdf,
    o.price_max_cdf, o.price_period, o.price_unit, o.region_id, rg.name_en AS region_name_en, rg.name_fr AS region_name_fr,
    ST_Y(o.location::geometry) AS latitude, ST_X(o.location::geometry) AS longitude, o.location_precision,
    o.contact_mode, o.attributes,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('locale', t.locale, 'title', t.title, 'description', t.description, 'origin', t.origin) ORDER BY t.locale)
        FROM listing_translations t WHERE t.listing_id = o.id), '[]'::jsonb) AS translations,
    o.title_en, o.title_fr, o.description_en, o.description_fr,
    o.expires_at, o.published_at, o.paused_at,
    o.removed_at, o.reminder_sent_at, o.moderation_reason_code, o.moderation_guidance, o.version,
    o.created_at, o.updated_at,
    p."nameEn" AS property_name_en, p."nameFr" AS property_name_fr,
    (SELECT COUNT(*) FROM listing_media m WHERE m.listing_id = o.id AND m.status = 'READY' AND m.processing_status <> 'FAILED') AS photo_count,
    (SELECT COUNT(*) FROM listing_contact_reveals r WHERE r.listing_id = o.id) AS contact_count,
    conflict.id AS conflicting_offer_id,
    conflict.kind AS conflicting_offer_kind,
    conflict.status AS conflicting_offer_status,
    pending.id AS pending_revision_id,
    pending.version AS pending_revision_version,
    pending.created_at AS pending_revision_created_at"#;

pub(super) const JOINS: &str = r#" LEFT JOIN stay_properties p ON p.id = o.property_id
    LEFT JOIN categories c ON c.id = o.category_id
    LEFT JOIN regions rg ON rg.id = o.region_id"#;

pub(super) fn conflict_join() -> String {
    format!(
        r#" LEFT JOIN LATERAL (
        SELECT b.id, {bkind} AS kind, b.status FROM listings b
        WHERE b.property_id = o.property_id AND b.id <> o.id AND {bkind} <> {okind}
          AND b.status IN ('LIVE', 'PENDING', 'PAUSED')
        ORDER BY CASE b.status WHEN 'LIVE' THEN 0 WHEN 'PENDING' THEN 1 ELSE 2 END, b.updated_at DESC, b.id
        LIMIT 1
    ) conflict ON true
    LEFT JOIN LATERAL (
        SELECT r.id, r.version, r.created_at FROM listing_revisions r
        WHERE r.listing_id = o.id AND r.status = 'PENDING'
        LIMIT 1
    ) pending ON true"#,
        bkind = kind_sql("b"),
        okind = kind_sql("o")
    )
}

pub async fn list(
    pool: &PgPool,
    city: City,
    owner_id: &str,
    query: &OwnerOfferQuery,
    page: PageRequest,
) -> Result<(Vec<OfferOwnerRow>, i64)> {
    let search = clean_search(query.q.as_deref());
    let mut total = QueryBuilder::<Postgres>::new(
        "SELECT COUNT(*) FROM listings o LEFT JOIN stay_properties p ON p.id = o.property_id WHERE o.city_id = ",
    );
    total
        .push_bind(city.code())
        .push(" AND o.owner_id = ")
        .push_bind(owner_id.to_string());
    push_filters(&mut total, query, search);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let conflict = conflict_join();
    let mut items = QueryBuilder::<Postgres>::new(format!(
        "SELECT {COLUMNS} FROM listings o {JOINS}{conflict} WHERE o.city_id = "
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
    if let Some(listing_type) = query.listing_type.as_deref() {
        builder
            .push(" AND o.listing_type = ")
            .push_bind(listing_type.to_string());
    }
    if let Some(category_id) = query.category_id.as_deref() {
        builder
            .push(" AND o.category_id IN (SELECT s.id FROM categories s JOIN categories r ON r.id = ")
            .push_bind(category_id.to_string())
            .push(" WHERE s.path = r.path OR s.path LIKE r.path || '/%')");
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
    let conflict = conflict_join();
    let sql = format!("SELECT {COLUMNS} FROM listings o {JOINS}{conflict} WHERE o.id = $1 AND o.owner_id = $2");
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(offer_id)
        .bind(owner_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn find(pool: &PgPool, offer_id: &str) -> Result<Option<OfferOwnerRow>> {
    let conflict = conflict_join();
    let sql = format!("SELECT {COLUMNS} FROM listings o {JOINS}{conflict} WHERE o.id = $1");
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn lock(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
) -> Result<Option<OfferOwnerRow>> {
    let conflict = conflict_join();
    let sql = format!(
        "SELECT {COLUMNS} FROM listings o {JOINS}{conflict} WHERE o.id = $1 FOR UPDATE OF o"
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

pub async fn has_ready_photo(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM listing_media WHERE listing_id = $1 AND status = 'READY' AND processing_status <> 'FAILED' AND storage_key IS NOT NULL)",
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
        &format!(
            "SELECT EXISTS (SELECT 1 FROM listings WHERE property_id = $1 AND {kind} = $2 AND status = 'LIVE' AND id <> $3)",
            kind = kind_sql("")
        ),
    )
    .bind(property_id)
    .bind(kind)
    .bind(exclude_id)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn seller_type(conn: &mut sqlx::PgConnection, owner_id: &str) -> Result<String> {
    Ok(sqlx::query_scalar::<_, String>("SELECT kind FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(&mut *conn)
        .await?
        .unwrap_or_else(|| "INDIVIDUAL".to_string()))
}

pub async fn ready_photo_count(conn: &mut sqlx::PgConnection, listing_id: &str) -> Result<i32> {
    let count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM listing_media WHERE listing_id = $1 AND status = 'READY' AND processing_status <> 'FAILED' AND storage_key IS NOT NULL",
    )
    .bind(listing_id)
    .fetch_one(&mut *conn)
    .await?;
    Ok(count as i32)
}
