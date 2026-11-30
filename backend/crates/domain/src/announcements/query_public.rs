use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::media_view::OfferPhotoRow;
use super::public_view::PublicOfferRow;
use super::types::PublicOfferQuery;
use super::validators::{escape_like, Sort};

const FROM_SQL: &str = r#" FROM offers o
    LEFT JOIN stay_properties p ON p.id = o.property_id AND p.city_id = o.city_id AND p."operatorId" = o.owner_id
    JOIN owners h ON h.id = o.owner_id
    JOIN offer_kinds k ON k.code = o.offer_kind
    JOIN city_offer_kinds ck ON ck.offer_kind = o.offer_kind AND ck.city_id = o.city_id
    WHERE o.city_id = "#;

const SELECT_SQL: &str = r#"SELECT o.id, o.offer_kind, o.title_en, o.title_fr, o.description_en, o.description_fr,
    o.price_cdf, o.price_on_request, o.price_period,
    COALESCE(o.area_sqm::float8, p.area_sqm::float8) AS area_sqm,
    COALESCE(o.plot_area_sqm::float8, p.plot_area_sqm::float8) AS plot_area_sqm,
    COALESCE(o.bedrooms, p.bedrooms) AS bedrooms, COALESCE(o.bathrooms, p.bathrooms) AS bathrooms,
    COALESCE(o.rooms, p.rooms) AS rooms, COALESCE(o.document_type, p.document_type) AS document_type,
    o.expires_at, o.published_at,
    COALESCE(o.property_type, p.property_type) AS property_type,
    COALESCE(p."nameEn", '') AS property_name_en, COALESCE(p."nameFr", '') AS property_name_fr,
    COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') AS neighborhood,
    o.city_id AS city,
    COALESCE(o.latitude::float8, p.latitude::float8) AS latitude,
    COALESCE(o.longitude::float8, p.longitude::float8) AS longitude,
    CASE WHEN o.property_id IS NULL THEN o.amenities ELSE p.amenities END AS amenities,
    COALESCE(NULLIF(o.house_rules_en, ''), p."houseRulesEn", '') AS house_rules_en,
    COALESCE(NULLIF(o.house_rules_fr, ''), p."houseRulesFr", '') AS house_rules_fr,
    COALESCE(o.pets_policy, p."petsPolicy") AS pets_policy,
    COALESCE(o.smoking_policy, p."smokingPolicy") AS smoking_policy,
    p.furnished_state, p.parking_spaces, p.floor_number, p.total_floors, p.year_built,
    p.building_condition, p.water_supply, p.electricity_supply, p.has_guard, p.has_fence,
    p.has_camera, p.fenced_plot, p.road_access, p.distance_to_main_road_m,
    p.available_from::text AS available_from, p.deposit_months, p.minimum_lease_months,
    COALESCE(p."verificationStatus", 'UNVERIFIED') AS verification_status, h.display_name AS owner_display_name,
    h.created_at AS owner_since"#;

const VISIBLE_SQL: &str = " AND o.status = 'LIVE' AND o.offer_kind IN ('sale', 'rent_long') AND k.active AND ck.enabled AND h.status = 'ACTIVE' AND (o.property_id IS NULL OR p.id IS NOT NULL) AND (p.status IS NULL OR p.status NOT IN ('SUSPENDED', 'ARCHIVED'))";

pub struct PublicFilters {
    pub query: PublicOfferQuery,
    pub min_price: Option<i64>,
    pub max_price: Option<i64>,
    pub sort: Sort,
}

pub async fn list(
    pool: &PgPool,
    city: City,
    filters: &PublicFilters,
    page: PageRequest,
) -> Result<(Vec<PublicOfferRow>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.code());
    push_filters(&mut total, filters);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.code());
    push_filters(&mut items, filters);
    items
        .push(" ORDER BY ")
        .push(filters.sort.order_by())
        .push(" LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items
        .build_query_as::<PublicOfferRow>()
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

fn push_filters(builder: &mut QueryBuilder<'_, Postgres>, filters: &PublicFilters) {
    let query = &filters.query;
    builder.push(VISIBLE_SQL);
    if let Some(kind) = query.offer_kind.as_deref() {
        builder
            .push(" AND o.offer_kind = ")
            .push_bind(kind.to_string());
    }
    if let Some(property_type) = query.property_type.as_deref() {
        builder
            .push(" AND COALESCE(o.property_type, p.property_type) = ")
            .push_bind(property_type.to_string());
    }
    if let Some(text) = super::validators::clean_search(query.q.as_deref()) {
        let pattern = format!("%{}%", escape_like(text));
        builder
            .push(" AND (o.title_en ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR o.title_fr ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR o.description_en ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR o.description_fr ILIKE ")
            .push_bind(pattern)
            .push(" ESCAPE '\\')");
    }
    if let Some(min_price) = filters.min_price {
        builder.push(" AND o.price_cdf >= ").push_bind(min_price);
    }
    if let Some(max_price) = filters.max_price {
        builder.push(" AND o.price_cdf <= ").push_bind(max_price);
    }
    if let Some(bedrooms) = query.bedrooms_min {
        builder.push(" AND COALESCE(o.bedrooms, p.bedrooms) >= ").push_bind(bedrooms);
    }
    if let Some(furnished) = query
        .furnished
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
    {
        builder
            .push(" AND p.furnished_state = ")
            .push_bind(furnished.to_string());
    }
    if let Some(parking) = query.parking_min {
        builder.push(" AND p.parking_spaces >= ").push_bind(parking);
    }
    if let Some(amenities) = query.amenities.as_deref() {
        let codes: Vec<String> = amenities
            .split(',')
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .map(str::to_string)
            .collect();
        if !codes.is_empty() {
            builder.push(" AND (CASE WHEN o.property_id IS NULL THEN o.amenities ELSE p.amenities END) ?& ").push_bind(codes);
        }
    }
    if let Some(area) = query.area_min {
        builder
            .push(" AND COALESCE(o.area_sqm, p.area_sqm) >= (")
            .push_bind(area)
            .push(")::numeric");
    }
    if let Some(area) = query.area_max {
        builder
            .push(" AND COALESCE(o.area_sqm, p.area_sqm) <= (")
            .push_bind(area)
            .push(")::numeric");
    }
    if let Some(plot_area) = query.plot_area_min {
        builder
            .push(" AND COALESCE(o.plot_area_sqm, p.plot_area_sqm) >= (")
            .push_bind(plot_area)
            .push(")::numeric");
    }
    if let Some(document_type) = super::validators::clean_search(query.document_type.as_deref()) {
        builder
            .push(" AND COALESCE(o.document_type, p.document_type) = ")
            .push_bind(document_type.to_string());
    }
}

pub async fn detail(pool: &PgPool, city: City, offer_id: &str) -> Result<Option<PublicOfferRow>> {
    let sql = format!("{SELECT_SQL}{FROM_SQL}$1{VISIBLE_SQL} AND o.id = $2");
    Ok(sqlx::query_as::<_, PublicOfferRow>(&sql)
        .bind(city.code())
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn photos(pool: &PgPool, offer_id: &str) -> Result<Vec<OfferPhotoRow>> {
    Ok(sqlx::query_as::<_, OfferPhotoRow>(
        r#"SELECT id, position, is_cover, alt_en, alt_fr, storage_key FROM offer_media
           WHERE offer_id = $1 AND status = 'READY' AND storage_key IS NOT NULL
           ORDER BY is_cover DESC, position, created_at, id LIMIT 12"#,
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

pub async fn cover_keys(
    pool: &PgPool,
    city: City,
    offer_ids: &[String],
) -> Result<Vec<(String, String)>> {
    if offer_ids.is_empty() {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_as::<_, (String, String)>(
        r#"SELECT DISTINCT ON (m.offer_id) m.offer_id, m.storage_key FROM offer_media m
           JOIN offers o ON o.id = m.offer_id AND o.city_id = $1
           WHERE m.offer_id = ANY($2) AND m.status = 'READY' AND m.storage_key IS NOT NULL
           ORDER BY m.offer_id, m.is_cover DESC, m.position, m.id"#,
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
           JOIN property_amenity_groups g ON g.id = a."groupId"
           WHERE a.code = ANY($1)
           ORDER BY g."sortOrder", a."sortOrder", a.code"#,
    )
    .bind(codes.to_vec())
    .fetch_all(pool)
    .await?)
}
