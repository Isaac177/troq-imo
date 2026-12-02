use chrono::{DateTime, Utc};
use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::validators::{clean_search, escape_like};

const VISIBLE: &str = " o.status = 'LIVE' AND o.category_id IS NOT NULL AND h.status = 'ACTIVE' \
     AND (o.property_id IS NULL OR p.status IS NULL OR p.status NOT IN ('SUSPENDED', 'ARCHIVED'))";

const FROM: &str = r#" FROM listings o
    JOIN owners h ON h.id = o.owner_id
    JOIN categories c ON c.id = o.category_id
    LEFT JOIN stay_properties p ON p.id = o.property_id
    LEFT JOIN regions rg ON rg.id = o.region_id AND rg.city_code = o.city_id"#;

#[derive(Debug, sqlx::FromRow)]
pub struct PublicListingRow {
    pub id: String,
    pub record_number: i64,
    pub city_id: String,
    pub status: String,
    pub category_id: String,
    pub category_path: String,
    pub listing_type: Option<String>,
    pub source_locale: Option<String>,
    pub price_model: Option<String>,
    pub price_cdf: Option<i64>,
    pub price_max_cdf: Option<i64>,
    pub price_period: String,
    pub price_unit: Option<String>,
    pub region_id: Option<String>,
    pub region_name_en: Option<String>,
    pub region_name_fr: Option<String>,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub location_precision: Option<String>,
    pub contact_mode: Option<String>,
    pub attributes: Value,
    pub translations: Value,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub published_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub seller_type: String,
    pub seller_name: String,
    pub seller_since: DateTime<Utc>,
}

const COLUMNS: &str = r#"SELECT o.id, o.record_number, o.city_id, o.status, o.category_id, c.path AS category_path,
    o.listing_type, o.source_locale, o.price_model, o.price_cdf, o.price_max_cdf, o.price_period, o.price_unit,
    o.region_id, rg.name_en AS region_name_en, rg.name_fr AS region_name_fr,
    ST_Y(o.location::geometry) AS latitude, ST_X(o.location::geometry) AS longitude, o.location_precision,
    o.contact_mode, o.attributes,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('locale', t.locale, 'title', t.title, 'description', t.description, 'origin', t.origin) ORDER BY t.locale)
        FROM listing_translations t WHERE t.listing_id = o.id), '[]'::jsonb) AS translations,
    o.title_en, o.title_fr, o.description_en, o.description_fr, o.published_at, o.expires_at,
    h.kind AS seller_type, h.display_name AS seller_name, h.created_at AS seller_since"#;

pub async fn detail(pool: &PgPool, city: City, listing_id: &str) -> Result<Option<PublicListingRow>> {
    let sql = format!("{COLUMNS}{FROM} WHERE o.city_id = $1 AND o.id = $2 AND{VISIBLE}");
    Ok(sqlx::query_as::<_, PublicListingRow>(&sql)
        .bind(city.code())
        .bind(listing_id)
        .fetch_optional(pool)
        .await?)
}

pub struct ListFilters {
    pub category: Option<String>,
    pub listing_type: Option<String>,
    pub region: Option<String>,
    pub seller: Option<String>,
    pub search: Option<String>,
    pub price_min: Option<i64>,
    pub price_max: Option<i64>,
    pub sort: ListSort,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ListSort {
    Newest,
    PriceAsc,
    PriceDesc,
}

impl ListSort {
    fn order_by(self) -> &'static str {
        match self {
            Self::Newest => "o.published_at DESC NULLS LAST, o.id",
            Self::PriceAsc => "o.price_cdf ASC NULLS LAST, o.published_at DESC NULLS LAST, o.id",
            Self::PriceDesc => "o.price_cdf DESC NULLS LAST, o.published_at DESC NULLS LAST, o.id",
        }
    }
}

fn push_filters(builder: &mut QueryBuilder<'_, Postgres>, filters: &ListFilters) {
    builder.push(" AND").push(VISIBLE);
    if let Some(category) = filters.category.as_deref() {
        builder
            .push(" AND c.path IN (SELECT s.path FROM categories s JOIN categories r ON r.id = ")
            .push_bind(category.to_string())
            .push(" WHERE s.path = r.path OR s.path LIKE r.path || '/%')");
    }
    if let Some(listing_type) = filters.listing_type.as_deref() {
        builder.push(" AND o.listing_type = ").push_bind(listing_type.to_string());
    }
    if let Some(region) = filters.region.as_deref() {
        builder
            .push(" AND o.region_id IN (WITH RECURSIVE d AS (SELECT id FROM regions WHERE city_code = o.city_id AND id = ")
            .push_bind(region.to_string())
            .push(" UNION ALL SELECT r.id FROM regions r JOIN d ON r.parent_id = d.id WHERE r.city_code = o.city_id) SELECT id FROM d)");
    }
    if let Some(seller) = filters.seller.as_deref() {
        builder.push(" AND h.kind = ").push_bind(seller.to_string());
    }
    if let Some(min) = filters.price_min {
        builder.push(" AND o.price_cdf >= ").push_bind(min);
    }
    if let Some(max) = filters.price_max {
        builder.push(" AND o.price_cdf <= ").push_bind(max);
    }
    if let Some(text) = clean_search(filters.search.as_deref()) {
        let pattern = format!("%{}%", escape_like(text));
        builder
            .push(" AND (o.title_en ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR o.title_fr ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR EXISTS (SELECT 1 FROM listing_translations lt WHERE lt.listing_id = o.id AND lt.title ILIKE ")
            .push_bind(pattern)
            .push(" ESCAPE '\\'))");
    }
}

pub async fn list(
    pool: &PgPool,
    city: City,
    filters: &ListFilters,
    page: PageRequest,
) -> Result<(Vec<PublicListingRow>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM} WHERE o.city_id = "));
    total.push_bind(city.code());
    push_filters(&mut total, filters);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!("{COLUMNS}{FROM} WHERE o.city_id = "));
    items.push_bind(city.code());
    push_filters(&mut items, filters);
    items
        .push(" ORDER BY ")
        .push(filters.sort.order_by())
        .push(" LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items.build_query_as::<PublicListingRow>().fetch_all(pool).await?;
    Ok((rows, total))
}
