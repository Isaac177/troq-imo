use kernel::error::{Error, ErrorCode, Result};
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, Transaction};

use super::types::CityRecord;

const COLUMNS: &str = "code, country_code, name_en, name_fr, timezone, default_language, active, launched_at,
    center_lat, center_lon, bounds_south, bounds_west, bounds_north, bounds_east, position";

const FILTER: &str = "WHERE ($1::text IS NULL OR code ILIKE $1 OR name_en ILIKE $1 OR name_fr ILIKE $1)
    AND ($2::boolean IS NULL OR active = $2)";

pub fn conflict_or(error: sqlx::Error, code: ErrorCode) -> Error {
    match &error {
        sqlx::Error::Database(database) if database.is_unique_violation() => Error::conflict(code),
        _ => Error::from(error),
    }
}

pub fn search_pattern(value: Option<&str>) -> Option<String> {
    value
        .map(str::trim)
        .filter(|text| !text.is_empty())
        .map(|text| format!("%{}%", text.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_")))
}

pub async fn list(
    pool: &PgPool,
    pattern: Option<&str>,
    active: Option<bool>,
    page: PageRequest,
) -> Result<(Vec<CityRecord>, i64)> {
    let rows = sqlx::query_as::<_, CityRecord>(&format!(
        "SELECT {COLUMNS} FROM cities {FILTER} ORDER BY position, code LIMIT $3 OFFSET $4"
    ))
    .bind(pattern)
    .bind(active)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    let total: i64 = sqlx::query_scalar(&format!("SELECT count(*) FROM cities {FILTER}"))
        .bind(pattern)
        .bind(active)
        .fetch_one(pool)
        .await?;
    Ok((rows, total))
}

pub async fn find(pool: &PgPool, code: &str) -> Result<Option<CityRecord>> {
    Ok(sqlx::query_as::<_, CityRecord>(&format!("SELECT {COLUMNS} FROM cities WHERE code = $1"))
        .bind(code)
        .fetch_optional(pool)
        .await?)
}

pub async fn lock(tx: &mut Transaction<'_, Postgres>, code: &str) -> Result<Option<CityRecord>> {
    Ok(sqlx::query_as::<_, CityRecord>(&format!("SELECT {COLUMNS} FROM cities WHERE code = $1 FOR UPDATE"))
        .bind(code)
        .fetch_optional(&mut **tx)
        .await?)
}

pub async fn count_active(tx: &mut Transaction<'_, Postgres>) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT count(*) FROM cities WHERE active")
        .fetch_one(&mut **tx)
        .await?)
}

pub async fn insert(tx: &mut Transaction<'_, Postgres>, record: &CityRecord, code_taken: ErrorCode) -> Result<()> {
    sqlx::query(
        "INSERT INTO cities (code, country_code, name_en, name_fr, timezone, default_language, active, launched_at,
            center_lat, center_lon, bounds_south, bounds_west, bounds_north, bounds_east, position)
         VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 THEN now() END, $8, $9, $10, $11, $12, $13, $14)",
    )
    .bind(&record.code)
    .bind(&record.country_code)
    .bind(&record.name_en)
    .bind(&record.name_fr)
    .bind(&record.timezone)
    .bind(&record.default_language)
    .bind(record.active)
    .bind(record.center_lat)
    .bind(record.center_lon)
    .bind(record.bounds_south)
    .bind(record.bounds_west)
    .bind(record.bounds_north)
    .bind(record.bounds_east)
    .bind(record.position)
    .execute(&mut **tx)
    .await
    .map_err(|error| conflict_or(error, code_taken))?;
    Ok(())
}

pub async fn save(tx: &mut Transaction<'_, Postgres>, record: &CityRecord) -> Result<()> {
    sqlx::query(
        "UPDATE cities SET name_en = $2, name_fr = $3, timezone = $4, default_language = $5, active = $6,
            launched_at = CASE WHEN $6 AND launched_at IS NULL THEN now() ELSE launched_at END,
            center_lat = $7, center_lon = $8, bounds_south = $9, bounds_west = $10, bounds_north = $11,
            bounds_east = $12, position = $13, updated_at = now()
         WHERE code = $1",
    )
    .bind(&record.code)
    .bind(&record.name_en)
    .bind(&record.name_fr)
    .bind(&record.timezone)
    .bind(&record.default_language)
    .bind(record.active)
    .bind(record.center_lat)
    .bind(record.center_lon)
    .bind(record.bounds_south)
    .bind(record.bounds_west)
    .bind(record.bounds_north)
    .bind(record.bounds_east)
    .bind(record.position)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn search_patterns_escape_wildcards() {
        assert_eq!(search_pattern(Some(" go ")).as_deref(), Some("%go%"));
        assert_eq!(search_pattern(Some("5%_")).as_deref(), Some("%5\\%\\_%"));
        assert_eq!(search_pattern(Some("  ")), None);
        assert_eq!(search_pattern(None), None);
    }
}
