use chrono::{DateTime, Utc};
use kernel::city::City;
use kernel::error::Result;
use serde_json::Value;
use sqlx::PgPool;

const VISIBLE: &str = " o.status = 'LIVE' AND o.category_id IS NOT NULL AND h.status = 'ACTIVE' \
     AND (o.property_id IS NULL OR p.status IS NULL OR p.status NOT IN ('SUSPENDED', 'ARCHIVED'))";

const FROM: &str = r#" FROM listings o
    JOIN owners h ON h.id = o.owner_id
    JOIN categories c ON c.id = o.category_id
    LEFT JOIN assets p ON p.id = o.property_id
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
    pub price_usd: Option<i64>,
    pub price_max_usd: Option<i64>,
    pub price_period: String,
    pub price_unit: Option<String>,
    pub region_id: Option<String>,
    pub region_name_en: Option<String>,
    pub region_name_fr: Option<String>,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub location_precision: Option<String>,
    pub hide_address: bool,
    pub hide_phone: bool,
    pub contact_mode: Option<String>,
    pub attributes: Value,
    pub translations: Value,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub published_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub seller_id: String,
    pub seller_type: String,
    pub seller_name: String,
    pub seller_since: DateTime<Utc>,
}

const COLUMNS: &str = r#"SELECT o.id, o.record_number, o.city_id, o.status, o.category_id, c.path AS category_path,
    o.listing_type, o.source_locale, o.price_model, o.price_cdf, o.price_max_cdf, o.price_usd, o.price_max_usd, o.price_period, o.price_unit,
    o.region_id, rg.name_en AS region_name_en, rg.name_fr AS region_name_fr,
    ST_Y(o.location::geometry) AS latitude, ST_X(o.location::geometry) AS longitude, o.location_precision, o.hide_address, o.hide_phone,
    o.contact_mode, o.attributes,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('locale', t.locale, 'title', t.title, 'description', t.description, 'origin', t.origin) ORDER BY t.locale)
        FROM listing_translations t WHERE t.listing_id = o.id), '[]'::jsonb) AS translations,
    listing_title(o, 'en') AS title_en, listing_title(o, 'fr') AS title_fr, listing_description(o, 'en') AS description_en, listing_description(o, 'fr') AS description_fr, o.published_at, o.expires_at,
    h.id AS seller_id, h.kind AS seller_type, h.display_name AS seller_name, h.created_at AS seller_since"#;

pub async fn detail(pool: &PgPool, city: City, listing_id: &str) -> Result<Option<PublicListingRow>> {
    let sql = format!("{COLUMNS}{FROM} WHERE o.city_id = $1 AND o.id = $2 AND{VISIBLE}");
    Ok(sqlx::query_as::<_, PublicListingRow>(&sql)
        .bind(city.code())
        .bind(listing_id)
        .fetch_optional(pool)
        .await?)
}
