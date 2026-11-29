use kernel::city::City;
use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder, Transaction};

use super::types::{PropertyListQuery, PropertyView};
use super::validation::ValidatedProperty;
use crate::properties::facts::property_facts_sql;
use crate::properties::http::like_pattern;

const BASE_COLUMNS: &str = r#"p.id, p."operatorId" AS operator_id, p.city_id AS city, p.timezone, p.status,
    p."publishedRevision" AS published_revision, p."nameEn" AS name_en, p."nameFr" AS name_fr,
    p."descriptionEn" AS description_en, p."descriptionFr" AS description_fr, p."addressLine" AS address_line,
    p.latitude::float8 AS latitude, p.longitude::float8 AS longitude, p.neighborhood,
    p."checkInFrom" AS check_in_from, p."checkInUntil" AS check_in_until, p."checkOutBy" AS check_out_by,
    p."houseRulesEn" AS house_rules_en, p."houseRulesFr" AS house_rules_fr,
    p."petsPolicy" AS pets_policy, p."smokingPolicy" AS smoking_policy,
    p."guestContactPhone" AS guest_contact_phone, p."guestContactEmail" AS guest_contact_email,
    COALESCE(NULLIF(p."guestContactPhone", ''), (SELECT h.guest_contact_phone FROM owners h WHERE h.id = p."operatorId"), '') AS effective_guest_contact_phone,
    COALESCE(NULLIF(p."guestContactEmail", ''), (SELECT h.guest_contact_email FROM owners h WHERE h.id = p."operatorId"), '') AS effective_guest_contact_email,
    p.amenities, p."verificationStatus" AS verification_status, p.version,
    p.property_type, p.area_sqm::float8 AS area_sqm, p.plot_area_sqm::float8 AS plot_area_sqm,
    p.bedrooms, p.bathrooms, p.rooms, p.document_type,
    p."createdAt" AS created_at, p."updatedAt" AS updated_at"#;

pub fn columns() -> String {
    format!("{BASE_COLUMNS}, {}", property_facts_sql("p"))
}

pub struct ListScope {
    pub member_owners: Vec<String>,
    pub full_owners: Vec<String>,
    pub property_ids: Vec<String>,
}

pub async fn find(pool: &PgPool, property_id: &str) -> Result<Option<PropertyView>> {
    let sql = format!("SELECT {} FROM stay_properties p WHERE p.id = $1", columns());
    Ok(sqlx::query_as::<_, PropertyView>(&sql).bind(property_id).fetch_optional(pool).await?)
}

pub async fn lock(conn: &mut PgConnection, property_id: &str) -> Result<Option<PropertyView>> {
    let sql = format!("SELECT {} FROM stay_properties p WHERE p.id = $1 FOR UPDATE OF p", columns());
    Ok(sqlx::query_as::<_, PropertyView>(&sql).bind(property_id).fetch_optional(&mut *conn).await?)
}

pub async fn list(
    pool: &PgPool,
    city: City,
    query: &PropertyListQuery,
    scope: &ListScope,
    page: PageRequest,
) -> Result<Page<PropertyView>> {
    let search = like_pattern(query.search.as_deref());
    let mut total = QueryBuilder::<Postgres>::new("SELECT COUNT(*) FROM stay_properties p WHERE TRUE");
    push_filters(&mut total, city, query, search.as_deref(), scope);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!("SELECT {} FROM stay_properties p WHERE TRUE", columns()));
    push_filters(&mut items, city, query, search.as_deref(), scope);
    items
        .push(r#" ORDER BY p."nameEn", p.id LIMIT "#)
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items.build_query_as::<PropertyView>().fetch_all(pool).await?;
    Ok(Page::new(rows, total, page))
}

fn push_filters(
    builder: &mut QueryBuilder<'_, Postgres>,
    city: City,
    query: &PropertyListQuery,
    search: Option<&str>,
    scope: &ListScope,
) {
    builder.push(" AND p.city_id = ").push_bind(city.code().to_string());
    builder
        .push(r#" AND p."operatorId" = ANY("#)
        .push_bind(scope.member_owners.clone())
        .push(r#") AND (p."operatorId" = ANY("#)
        .push_bind(scope.full_owners.clone())
        .push(") OR p.id = ANY(")
        .push_bind(scope.property_ids.clone())
        .push("))");
    if let Some(status) = query.status.as_deref() {
        builder.push(" AND p.status = ").push_bind(status.to_string());
    }
    if let Some(owner_id) = query.owner_id.as_deref() {
        builder.push(r#" AND p."operatorId" = "#).push_bind(owner_id.to_string());
    }
    if let Some(search) = search {
        builder
            .push(r#" AND (p."nameEn" ILIKE "#)
            .push_bind(search.to_string())
            .push(r#" ESCAPE '\' OR p."nameFr" ILIKE "#)
            .push_bind(search.to_string())
            .push(r#" ESCAPE '\')"#);
    }
}

pub async fn owner_status(pool: &PgPool, owner_id: &str, city: City) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT status FROM owners WHERE id = $1 AND city_id = $2")
        .bind(owner_id)
        .bind(city.code())
        .fetch_optional(pool)
        .await?)
}

pub async fn insert(
    tx: &mut Transaction<'_, Postgres>,
    property_id: &str,
    city: City,
    input: &ValidatedProperty,
) -> Result<()> {
    let (latitude, longitude) = match input.coordinates {
        Some((lat, lng)) => (Some(lat), Some(lng)),
        None => (None, None),
    };
    sqlx::query(
        r#"INSERT INTO stay_properties
           (id, city_id, "operatorId", timezone, status, "nameEn", "nameFr", "descriptionEn", "descriptionFr",
            "addressLine", latitude, longitude, property_type, area_sqm, plot_area_sqm, bedrooms, bathrooms,
            rooms, document_type)
           VALUES ($1, $2, $3, $4, 'DRAFT', $5, $6, $7, $8, $9, $10::float8::numeric, $11::float8::numeric,
            $12, $13::float8::numeric, $14::float8::numeric, $15, $16, $17, $18)"#,
    )
    .bind(property_id)
    .bind(city.code())
    .bind(&input.owner_id)
    .bind(&input.timezone)
    .bind(&input.name_en)
    .bind(&input.name_fr)
    .bind(&input.description_en)
    .bind(&input.description_fr)
    .bind(&input.address_line)
    .bind(latitude)
    .bind(longitude)
    .bind(&input.fields.property_type)
    .bind(input.fields.area_sqm)
    .bind(input.fields.plot_area_sqm)
    .bind(input.fields.bedrooms)
    .bind(input.fields.bathrooms)
    .bind(input.fields.rooms)
    .bind(&input.fields.document_type)
    .execute(&mut **tx)
    .await?;
    Ok(())
}
