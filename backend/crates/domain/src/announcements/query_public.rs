use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::media_view::OfferPhotoRow;
use super::public_view::PublicOfferRow;
use super::facets::{push_filters, FilterSet};
use super::validators::Sort;

pub(super) const FROM_SQL: &str = r#" FROM offers o
    LEFT JOIN stay_properties p ON p.id = o.property_id AND p.city_id = o.city_id AND p."operatorId" = o.owner_id
    JOIN owners h ON h.id = o.owner_id
    LEFT JOIN offer_search s ON s.offer_id = o.id
    JOIN offer_kinds k ON k.code = o.offer_kind
    JOIN city_offer_kinds ck ON ck.offer_kind = o.offer_kind AND ck.city_id = o.city_id
    WHERE o.city_id = "#;

const SELECT_SQL: &str = r#"SELECT o.id, o.record_number, o.offer_kind, o.title_en, o.title_fr, o.description_en, o.description_fr,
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
    o.owner_id AS owner_id, h.created_at AS owner_since"#;

pub(super) const VISIBLE_SQL: &str = " AND o.status = 'LIVE' AND o.offer_kind IN ('sale', 'rent_long') AND k.active AND ck.enabled AND h.status = 'ACTIVE' AND (o.property_id IS NULL OR p.id IS NOT NULL) AND (p.status IS NULL OR p.status NOT IN ('SUSPENDED', 'ARCHIVED'))";

pub async fn list(
    pool: &PgPool,
    city: City,
    filters: &FilterSet,
    page: PageRequest,
) -> Result<(Vec<PublicOfferRow>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.code());
    push_filters(&mut total, filters, None);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.code());
    push_filters(&mut items, filters, None);
    items.push(" ORDER BY ");
    match (filters.sort, filters.search.as_ref()) {
        (Sort::Relevance, Some(terms)) => {
            items
                .push("offer_search_score(s.vec, s.terms, offer_search_query(")
                .push_bind(terms.tokens.clone())
                .push("), ")
                .push_bind(terms.tokens.clone())
                .push(", o.published_at) DESC, o.published_at DESC NULLS LAST, o.id");
        }
        _ => {
            items.push(filters.sort.order_by());
        }
    }
    items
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
        "SELECT h.whatsapp_number FROM offers o JOIN owners h ON h.id = o.owner_id WHERE o.id = $1",
    )
    .bind(offer_id)
    .fetch_optional(pool)
    .await?
    .flatten())
}
