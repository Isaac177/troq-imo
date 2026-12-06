use chrono::{DateTime, Utc};
use kernel::error::Result;
use serde_json::Value;
use sqlx::{FromRow, PgPool};

use super::types::PriceView;

#[derive(Debug, FromRow)]
pub struct CardRow {
    pub id: String,
    pub record_number: i64,
    pub title: String,
    pub price_model: String,
    pub price_cdf: Option<i64>,
    pub price_max_cdf: Option<i64>,
    pub price_usd: Option<i64>,
    pub price_max_usd: Option<i64>,
    pub price_period: String,
    pub price_unit: Option<String>,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
    pub listing_type: Option<String>,
    pub city_id: String,
    pub region_id: Option<String>,
    pub region_name: Option<String>,
    pub attributes: Value,
    pub published_at: Option<DateTime<Utc>>,
    pub seller_badge: Option<String>,
}

impl CardRow {
    pub fn price(&self) -> PriceView {
        PriceView {
            model: self.price_model.clone(),
            cdf: self.price_cdf.map(|minor| minor / 100),
            max_cdf: self.price_max_cdf.map(|minor| minor / 100),
            usd: self.price_usd.map(|minor| minor as f64 / 100.0),
            max_usd: self.price_max_usd.map(|minor| minor as f64 / 100.0),
            period: self.price_period.clone(),
            unit: self.price_unit.clone(),
        }
    }
}

pub async fn fetch(pool: &PgPool, ids: &[String], lang: &str) -> Result<Vec<CardRow>> {
    if ids.is_empty() {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_as::<_, CardRow>(
        r#"SELECT l.id, l.record_number,
                  COALESCE(
                      NULLIF(tr.title, ''), NULLIF(ts.title, ''),
                      NULLIF(CASE WHEN $2 = 'fr' THEN listing_title(l, 'fr') ELSE listing_title(l, 'en') END, ''),
                      NULLIF(listing_title(l, 'en'), ''), listing_title(l, 'fr'), ''
                  ) AS title,
                  COALESCE(l.price_model, 'FIXED') AS price_model,
                  l.price_cdf, l.price_max_cdf, l.price_usd, l.price_max_usd, l.price_period, l.price_unit,
                  l.category_id, c.path AS category_path, l.listing_type, l.city_id, l.region_id,
                  CASE WHEN $2 = 'fr' THEN r.name_fr ELSE r.name_en END AS region_name,
                  l.attributes, l.published_at, ls.seller_badge
           FROM listings l
           LEFT JOIN listing_search ls ON ls.listing_id = l.id
           LEFT JOIN categories c ON c.id = l.category_id
           LEFT JOIN listing_translations tr ON tr.listing_id = l.id AND tr.locale = $2
           LEFT JOIN listing_translations ts ON ts.listing_id = l.id AND ts.locale = l.source_locale
           LEFT JOIN regions r ON r.id = l.region_id
           WHERE l.id = ANY($1)"#,
    )
    .bind(ids.to_vec())
    .bind(lang)
    .fetch_all(pool)
    .await?)
}
