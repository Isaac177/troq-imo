use serde_json::Value;
use sqlx::PgConnection;

use super::listing_content::{ListingContent, PriceValues, Translation};
use kernel::error::Result;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Target {
    Listing,
    Revision,
}

impl Target {
    fn table(self) -> &'static str {
        match self {
            Self::Listing => "listings",
            Self::Revision => "listing_revisions",
        }
    }

    fn translations(self) -> (&'static str, &'static str) {
        match self {
            Self::Listing => ("listing_translations", "listing_id"),
            Self::Revision => ("listing_revision_translations", "revision_id"),
        }
    }
}

#[derive(sqlx::FromRow)]
struct ContentRow {
    category_id: Option<String>,
    listing_type: Option<String>,
    source_locale: Option<String>,
    price_model: Option<String>,
    price_cdf: Option<i64>,
    price_max_cdf: Option<i64>,
    price_usd: Option<i64>,
    price_max_usd: Option<i64>,
    price_period: String,
    price_unit: Option<String>,
    region_id: Option<String>,
    latitude: Option<f64>,
    longitude: Option<f64>,
    location_precision: Option<String>,
    hide_address: bool,
    hide_phone: bool,
    attributes: Value,
}

#[derive(sqlx::FromRow)]
struct TranslationRow {
    locale: String,
    title: String,
    description: String,
    origin: String,
}

pub async fn load_content(conn: &mut PgConnection, target: Target, id: &str) -> Result<ListingContent> {
    let sql = format!(
        "SELECT category_id, listing_type, source_locale, price_model, price_cdf, price_max_cdf, price_usd, price_max_usd, price_period, price_unit, \
         region_id, ST_Y(location::geometry) AS latitude, ST_X(location::geometry) AS longitude, location_precision, hide_address, hide_phone, attributes \
         FROM {} WHERE id = $1",
        target.table()
    );
    let row = sqlx::query_as::<_, ContentRow>(&sql).bind(id).fetch_one(&mut *conn).await?;
    let (table, key) = target.translations();
    let sql = format!("SELECT locale, title, description, origin FROM {table} WHERE {key} = $1 ORDER BY locale");
    let rows = sqlx::query_as::<_, TranslationRow>(&sql).bind(id).fetch_all(&mut *conn).await?;
    Ok(ListingContent {
        category_id: row.category_id,
        listing_type: row.listing_type,
        source_locale: row.source_locale,
        translations: rows
            .into_iter()
            .map(|item| (item.locale, Translation { title: item.title, description: item.description, origin: item.origin }))
            .collect(),
        price: PriceValues {
            model: row.price_model,
            cdf: row.price_cdf,
            max_cdf: row.price_max_cdf,
            usd: row.price_usd,
            max_usd: row.price_max_usd,
            period: Some(row.price_period),
            unit: row.price_unit,
        },
        region_id: row.region_id,
        location: row.latitude.zip(row.longitude),
        location_precision: row.location_precision,
        hide_address: row.hide_address,
        hide_phone: row.hide_phone,
        attributes: row.attributes.as_object().cloned().unwrap_or_default(),
    })
}

pub async fn write_content(
    conn: &mut PgConnection,
    target: Target,
    id: &str,
    content: &ListingContent,
    contact_mode: Option<&str>,
) -> Result<()> {
    let contact = match target {
        Target::Listing => ", contact_mode = COALESCE($19, contact_mode)",
        Target::Revision => "",
    };
    let sql = format!(
        "UPDATE {} SET category_id = $2, listing_type = $3, source_locale = $4, price_model = $5, price_cdf = $6, \
         price_max_cdf = $7, price_usd = $8, price_max_usd = $9, price_period = COALESCE($10, price_period), price_unit = $11, region_id = $12, \
         location = CASE WHEN $13::float8 IS NULL OR $14::float8 IS NULL THEN NULL \
           ELSE ST_SetSRID(ST_MakePoint($14::float8, $13::float8), 4326)::geography END, \
         location_precision = $15, attributes = $16, hide_address = $17, hide_phone = $18{contact} WHERE id = $1",
        target.table()
    );
    let precision = content
        .location
        .map(|_| content.location_precision.clone().unwrap_or_else(|| "APPROXIMATE".to_string()))
        .or_else(|| content.location_precision.clone());
    let mut query = sqlx::query(&sql)
        .bind(id)
        .bind(content.category_id.as_deref())
        .bind(content.listing_type.as_deref())
        .bind(content.source_locale.as_deref())
        .bind(content.price.model.as_deref())
        .bind(content.price.cdf)
        .bind(content.price.max_cdf)
        .bind(content.price.usd)
        .bind(content.price.max_usd)
        .bind(content.price.period.as_deref())
        .bind(content.price.unit.as_deref())
        .bind(content.region_id.as_deref())
        .bind(content.location.map(|point| point.0))
        .bind(content.location.map(|point| point.1))
        .bind(precision)
        .bind(Value::Object(content.attributes.clone()))
        .bind(content.hide_address)
        .bind(content.hide_phone);
    if target == Target::Listing {
        query = query.bind(contact_mode);
    }
    query.execute(&mut *conn).await?;
    replace_translations(conn, target, id, content).await
}

async fn replace_translations(conn: &mut PgConnection, target: Target, id: &str, content: &ListingContent) -> Result<()> {
    let (table, key) = target.translations();
    sqlx::query(&format!("DELETE FROM {table} WHERE {key} = $1")).bind(id).execute(&mut *conn).await?;
    let sql = format!("INSERT INTO {table} ({key}, locale, title, description, origin) VALUES ($1, $2, $3, $4, $5)");
    for (locale, entry) in &content.translations {
        if entry.title.is_empty() && entry.description.is_empty() {
            continue;
        }
        sqlx::query(&sql)
            .bind(id)
            .bind(locale)
            .bind(&entry.title)
            .bind(&entry.description)
            .bind(&entry.origin)
            .execute(&mut *conn)
            .await?;
    }
    Ok(())
}

pub async fn replace_index(conn: &mut PgConnection, listing_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM listing_attribute_index WHERE listing_id = $1")
        .bind(listing_id)
        .execute(&mut *conn)
        .await?;
    sqlx::query(
        r#"INSERT INTO listing_attribute_index
             (listing_id, attribute_key, value_text, value_number, value_number_max, value_bool, city_id, category_id, status)
           SELECT DISTINCT ON (e.attribute_key, COALESCE(e.value_text, ''))
             l.id, e.attribute_key, e.value_text, e.value_number, e.value_number_max, e.value_bool, l.city_id, l.category_id, l.status
           FROM listings l CROSS JOIN LATERAL listing_attribute_index_entries(l.attributes) e
           WHERE l.id = $1 AND l.category_id IS NOT NULL"#,
    )
    .bind(listing_id)
    .execute(&mut *conn)
    .await?;
    Ok(())
}
