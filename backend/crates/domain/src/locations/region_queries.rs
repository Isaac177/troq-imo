use kernel::error::{ErrorCode, Result};
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, Transaction};

use super::city_queries::conflict_or;
use super::types::RegionRecord;

const COLUMNS: &str = "id, city_code, parent_id, level, slug, name_en, name_fr, position, active,
    centroid_lat, centroid_lon, aliases";

const ADMIN_FILTER: &str = "WHERE ($1::text IS NULL OR city_code = $1)
    AND ($2::text IS NULL OR parent_id = $2)
    AND ($3::text IS NULL OR level = $3)
    AND ($4::text IS NULL OR slug ILIKE $4 OR name_en ILIKE $4 OR name_fr ILIKE $4)
    AND ($5::boolean IS NULL OR active = $5)";

pub const PUBLIC_LIMIT: i64 = 500;

pub struct AdminFilter<'a> {
    pub city: Option<&'a str>,
    pub parent: Option<&'a str>,
    pub level: Option<&'a str>,
    pub pattern: Option<&'a str>,
    pub active: Option<bool>,
}

pub async fn list_public(
    pool: &PgPool,
    city: &str,
    parent: Option<&str>,
    level: Option<&str>,
) -> Result<Vec<RegionRecord>> {
    Ok(sqlx::query_as::<_, RegionRecord>(&format!(
        "SELECT {COLUMNS} FROM regions
         WHERE city_code = $1 AND active AND level <> 'CITY'
           AND ($2::text IS NULL OR parent_id = $2)
           AND ($3::text IS NULL OR level = $3)
         ORDER BY position, name_en LIMIT $4"
    ))
    .bind(city)
    .bind(parent)
    .bind(level)
    .bind(PUBLIC_LIMIT)
    .fetch_all(pool)
    .await?)
}

pub async fn list_admin(
    pool: &PgPool,
    filter: &AdminFilter<'_>,
    page: PageRequest,
) -> Result<(Vec<RegionRecord>, i64)> {
    let rows = sqlx::query_as::<_, RegionRecord>(&format!(
        "SELECT {COLUMNS} FROM regions {ADMIN_FILTER} ORDER BY city_code, position, name_en LIMIT $6 OFFSET $7"
    ))
    .bind(filter.city)
    .bind(filter.parent)
    .bind(filter.level)
    .bind(filter.pattern)
    .bind(filter.active)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    let total: i64 = sqlx::query_scalar(&format!("SELECT count(*) FROM regions {ADMIN_FILTER}"))
        .bind(filter.city)
        .bind(filter.parent)
        .bind(filter.level)
        .bind(filter.pattern)
        .bind(filter.active)
        .fetch_one(pool)
        .await?;
    Ok((rows, total))
}

pub async fn find(pool: &PgPool, id: &str) -> Result<Option<RegionRecord>> {
    Ok(sqlx::query_as::<_, RegionRecord>(&format!("SELECT {COLUMNS} FROM regions WHERE id = $1"))
        .bind(id)
        .fetch_optional(pool)
        .await?)
}

pub async fn lock(tx: &mut Transaction<'_, Postgres>, id: &str) -> Result<Option<RegionRecord>> {
    Ok(sqlx::query_as::<_, RegionRecord>(&format!("SELECT {COLUMNS} FROM regions WHERE id = $1 FOR UPDATE"))
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn insert(tx: &mut Transaction<'_, Postgres>, record: &RegionRecord, slug_taken: ErrorCode) -> Result<()> {
    sqlx::query(
        "INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position, active,
            centroid_lat, centroid_lon, aliases)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)",
    )
    .bind(&record.id)
    .bind(&record.city_code)
    .bind(&record.parent_id)
    .bind(&record.level)
    .bind(&record.slug)
    .bind(&record.name_en)
    .bind(&record.name_fr)
    .bind(record.position)
    .bind(record.active)
    .bind(record.centroid_lat)
    .bind(record.centroid_lon)
    .bind(&record.aliases)
    .execute(&mut **tx)
    .await
    .map_err(|error| conflict_or(error, slug_taken))?;
    Ok(())
}

pub async fn save(tx: &mut Transaction<'_, Postgres>, record: &RegionRecord, slug_taken: ErrorCode) -> Result<()> {
    sqlx::query(
        "UPDATE regions SET slug = $2, name_en = $3, name_fr = $4, position = $5, active = $6,
            centroid_lat = $7, centroid_lon = $8, aliases = $9, updated_at = now()
         WHERE id = $1",
    )
    .bind(&record.id)
    .bind(&record.slug)
    .bind(&record.name_en)
    .bind(&record.name_fr)
    .bind(record.position)
    .bind(record.active)
    .bind(record.centroid_lat)
    .bind(record.centroid_lon)
    .bind(&record.aliases)
    .execute(&mut **tx)
    .await
    .map_err(|error| conflict_or(error, slug_taken))?;
    Ok(())
}

pub async fn next_position(tx: &mut Transaction<'_, Postgres>, city: &str, parent: Option<&str>) -> Result<i32> {
    Ok(sqlx::query_scalar(
        "SELECT COALESCE(max(position), 0) + 1 FROM regions
         WHERE city_code = $1 AND parent_id IS NOT DISTINCT FROM $2",
    )
    .bind(city)
    .bind(parent)
    .fetch_one(&mut **tx)
    .await?)
}

pub async fn sync_city_root(tx: &mut Transaction<'_, Postgres>, city: &str, name_en: &str, name_fr: &str) -> Result<()> {
    sqlx::query(
        "UPDATE regions SET name_en = $2, name_fr = $3, updated_at = now() WHERE city_code = $1 AND level = 'CITY'",
    )
    .bind(city)
    .bind(name_en)
    .bind(name_fr)
    .execute(&mut **tx)
    .await?;
    Ok(())
}
