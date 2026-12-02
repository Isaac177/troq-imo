use kernel::error::{Error, Result};
use kernel::City;
use sqlx::PgPool;

use super::messages::{CITY_NOT_FOUND, REGION_CITY_MISMATCH, REGION_NOT_FOUND};
use super::region_queries;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ResolvedRegion {
    pub id: String,
    pub city_code: String,
    pub parent_id: Option<String>,
    pub level: String,
    pub slug: String,
    pub name_en: String,
    pub name_fr: String,
}

pub async fn resolve_region(pool: &PgPool, city: City, region_id: &str) -> Result<ResolvedRegion> {
    let record = region_queries::find(pool, region_id.trim())
        .await?
        .filter(|record| record.active)
        .ok_or_else(|| Error::bad_request(REGION_NOT_FOUND).with_params(serde_json::json!({ "regionId": region_id })))?;
    if record.city_code != city.code() {
        return Err(Error::bad_request(REGION_CITY_MISMATCH)
            .with_params(serde_json::json!({ "regionId": region_id, "city": city.code(), "regionCity": record.city_code })));
    }
    Ok(ResolvedRegion {
        id: record.id,
        city_code: record.city_code,
        parent_id: record.parent_id,
        level: record.level,
        slug: record.slug,
        name_en: record.name_en,
        name_fr: record.name_fr,
    })
}

pub async fn resolve_optional_region(
    pool: &PgPool,
    city: City,
    region_id: Option<&str>,
) -> Result<Option<ResolvedRegion>> {
    match region_id.map(str::trim).filter(|id| !id.is_empty()) {
        Some(id) => resolve_region(pool, city, id).await.map(Some),
        None => Ok(None),
    }
}

pub fn active_city(code: Option<&str>) -> Result<City> {
    code.map(str::trim)
        .filter(|value| !value.is_empty())
        .and_then(|value| City::from_code(value).ok())
        .filter(|city| city.is_active())
        .ok_or_else(|| Error::bad_request(CITY_NOT_FOUND).with_params(serde_json::json!({ "city": code })))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn active_city_accepts_known_codes_in_any_case() {
        assert_eq!(active_city(Some(" goma ")).unwrap(), City::GOMA);
    }

    #[test]
    fn active_city_rejects_missing_and_unknown_codes() {
        assert!(active_city(None).is_err());
        assert!(active_city(Some("")).is_err());
        assert!(active_city(Some("PARIS")).is_err());
    }
}
