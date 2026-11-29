use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder, Transaction};

use super::owner_view::OfferOwnerRow;
use super::types::OwnerOfferQuery;
use super::validators::{clean_search, escape_like};

pub const COLUMNS: &str = r#"o.id, o.city_id, o.owner_id, o.property_id, o.offer_kind, o.status,
    o.title_en, o.title_fr, o.description_en, o.description_fr, o.price_cdf, o.price_period,
    o.area_sqm::float8 AS area_sqm, o.plot_area_sqm::float8 AS plot_area_sqm,
    o.bedrooms, o.bathrooms, o.rooms, o.document_type, o.expires_at, o.published_at, o.paused_at,
    o.removed_at, o.reminder_sent_at, o.moderation_reason_code, o.moderation_guidance, o.version,
    o.created_at, o.updated_at,
    p."nameEn" AS property_name_en, p."nameFr" AS property_name_fr, p.property_type, p.neighborhood,
    (SELECT COUNT(*) FROM offer_media m WHERE m.offer_id = o.id AND m.status = 'READY') AS photo_count,
    (SELECT COUNT(*) FROM offer_contact_reveals r WHERE r.offer_id = o.id) AS contact_count"#;

pub async fn list(
    pool: &PgPool,
    city: City,
    owner_id: &str,
    query: &OwnerOfferQuery,
    page: PageRequest,
) -> Result<(Vec<OfferOwnerRow>, i64)> {
    let search = clean_search(query.q.as_deref());
    let mut total = QueryBuilder::<Postgres>::new(
        "SELECT COUNT(*) FROM offers o JOIN stay_properties p ON p.id = o.property_id WHERE o.city_id = ",
    );
    total.push_bind(city.code()).push(" AND o.owner_id = ").push_bind(owner_id.to_string());
    push_filters(&mut total, query, search);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!(
        "SELECT {COLUMNS} FROM offers o JOIN stay_properties p ON p.id = o.property_id WHERE o.city_id = "
    ));
    items.push_bind(city.code()).push(" AND o.owner_id = ").push_bind(owner_id.to_string());
    push_filters(&mut items, query, search);
    items
        .push(" ORDER BY o.updated_at DESC, o.id LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items.build_query_as::<OfferOwnerRow>().fetch_all(pool).await?;
    Ok((rows, total))
}

fn push_filters(builder: &mut QueryBuilder<'_, Postgres>, query: &OwnerOfferQuery, search: Option<&str>) {
    if let Some(status) = query.status.as_deref() {
        builder.push(" AND o.status = ").push_bind(status.to_string());
    }
    if let Some(kind) = query.offer_kind.as_deref() {
        builder.push(" AND o.offer_kind = ").push_bind(kind.to_string());
    }
    if let Some(property_id) = query.property_id.as_deref() {
        builder.push(" AND o.property_id = ").push_bind(property_id.to_string());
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

pub async fn find_owned(pool: &PgPool, owner_id: &str, offer_id: &str) -> Result<Option<OfferOwnerRow>> {
    let sql = format!("SELECT {COLUMNS} FROM offers o JOIN stay_properties p ON p.id = o.property_id WHERE o.id = $1 AND o.owner_id = $2");
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(offer_id)
        .bind(owner_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn find(pool: &PgPool, offer_id: &str) -> Result<Option<OfferOwnerRow>> {
    let sql = format!("SELECT {COLUMNS} FROM offers o JOIN stay_properties p ON p.id = o.property_id WHERE o.id = $1");
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql).bind(offer_id).fetch_optional(pool).await?)
}

pub async fn lock(tx: &mut Transaction<'_, Postgres>, offer_id: &str) -> Result<Option<OfferOwnerRow>> {
    let sql = format!(
        "SELECT {COLUMNS} FROM offers o JOIN stay_properties p ON p.id = o.property_id WHERE o.id = $1 FOR UPDATE OF o"
    );
    Ok(sqlx::query_as::<_, OfferOwnerRow>(&sql).bind(offer_id).fetch_optional(&mut **tx).await?)
}

pub async fn owner_state(pool: &PgPool, owner_id: &str) -> Result<Option<(String, String)>> {
    let row: Option<(String, String)> = sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(pool)
        .await?;
    Ok(row)
}

pub async fn owner_state_tx(
    tx: &mut Transaction<'_, Postgres>,
    owner_id: &str,
) -> Result<Option<(String, String)>> {
    let row: Option<(String, String)> = sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(&mut **tx)
        .await?;
    Ok(row)
}

#[derive(Debug, sqlx::FromRow)]
pub struct PropertyRecord {
    pub id: String,
    pub owner_id: String,
    pub status: String,
    pub property_type: Option<String>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
}

pub async fn property(pool: &PgPool, property_id: &str, city: City) -> Result<Option<PropertyRecord>> {
    Ok(sqlx::query_as::<_, PropertyRecord>(
        r#"SELECT id, "operatorId" AS owner_id, status, property_type,
           area_sqm::float8 AS area_sqm, plot_area_sqm::float8 AS plot_area_sqm,
           bedrooms, bathrooms, rooms, document_type
           FROM stay_properties WHERE id = $1 AND city_id = $2"#,
    )
    .bind(property_id)
    .bind(city.code())
    .fetch_optional(pool)
    .await?)
}

pub async fn property_tx(
    tx: &mut Transaction<'_, Postgres>,
    property_id: &str,
    city: City,
) -> Result<Option<PropertyRecord>> {
    Ok(sqlx::query_as::<_, PropertyRecord>(
        r#"SELECT id, "operatorId" AS owner_id, status, property_type,
           area_sqm::float8 AS area_sqm, plot_area_sqm::float8 AS plot_area_sqm,
           bedrooms, bathrooms, rooms, document_type
           FROM stay_properties WHERE id = $1 AND city_id = $2"#,
    )
    .bind(property_id)
    .bind(city.code())
    .fetch_optional(&mut **tx)
    .await?)
}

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

pub async fn kind_allowed_for_type(pool: &PgPool, property_type: Option<&str>, kind: &str) -> Result<bool> {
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
