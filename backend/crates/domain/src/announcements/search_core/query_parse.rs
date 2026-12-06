use std::sync::Arc;

use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::attribute_filters;
use super::params::{amount, invalid, list, number, whole, RawParams};
use super::terms::Terms;
use super::types::{CategoryScope, GeoFilter, SearchQuery, SortKey};
use crate::catalog::messages::CATEGORY_NOT_FOUND;
use crate::catalog::vocab::{contains, ValueType, LISTING_TYPES};
use crate::catalog::{load_effective, EffectiveSchema};

const MAX_RADIUS_KM: f64 = 500.0;
pub const POSTED_WINDOWS: [u32; 3] = [1, 7, 30];
pub const BADGES: [&str; 2] = ["VERIFIED", "BUSINESS"];

pub fn sort_key(raw: Option<&str>) -> Result<SortKey> {
    match raw.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(SortKey::Relevance),
        Some("relevance") => Ok(SortKey::Relevance),
        Some("newest") => Ok(SortKey::Newest),
        Some("price_asc") => Ok(SortKey::PriceAsc),
        Some("price_desc") => Ok(SortKey::PriceDesc),
        Some("distance") => Ok(SortKey::Distance),
        Some(_) => Err(invalid("sort", "unknown_value")),
    }
}

fn geo(raw: &RawParams) -> Result<Option<GeoFilter>> {
    let lat = number("lat", raw.lat.as_deref())?;
    let lon = number("lon", raw.lon.as_deref())?;
    let radius = number("radius_km", raw.radius_km.as_deref())?;
    match (lat, lon) {
        (None, None) if radius.is_none() => Ok(None),
        (Some(lat), Some(lon)) => {
            if !(-90.0..=90.0).contains(&lat) {
                return Err(invalid("lat", "invalid"));
            }
            if !(-180.0..=180.0).contains(&lon) {
                return Err(invalid("lon", "invalid"));
            }
            if radius.is_some_and(|value| value <= 0.0 || value > MAX_RADIUS_KM) {
                return Err(invalid("radius_km", "invalid"));
            }
            Ok(Some(GeoFilter { lat, lon, radius_km: radius }))
        }
        _ => Err(invalid("lat", "incomplete")),
    }
}

pub fn assemble(
    city: &str,
    lang: String,
    raw: &RawParams,
    scope: Option<(CategoryScope, Arc<EffectiveSchema>)>,
) -> Result<SearchQuery> {
    let listing_types = list("type", raw.types.as_deref())?;
    if listing_types.iter().any(|value| !contains(LISTING_TYPES, value)) {
        return Err(invalid("type", "unknown_value"));
    }
    let regions = list("region", raw.region.as_deref())?;
    let price_min = amount("price_min", raw.price_min.as_deref())?;
    let price_max = amount("price_max", raw.price_max.as_deref())?;
    if matches!((price_min, price_max), (Some(low), Some(high)) if low > high) {
        return Err(invalid("price_min", "range"));
    }
    let usd = match raw.currency.as_deref().map(str::trim).map(str::to_ascii_uppercase).as_deref() {
        None | Some("") | Some("CDF") => false,
        Some("USD") => true,
        Some(_) => return Err(invalid("currency", "unknown_value")),
    };
    let posted_within = whole("posted_within", raw.posted_within.as_deref())?;
    if posted_within.is_some_and(|days| !POSTED_WINDOWS.contains(&days)) {
        return Err(invalid("posted_within", "unknown_value"));
    }
    let badges = list("badge", raw.badge.as_deref())?;
    if badges.iter().any(|value| !BADGES.contains(&value.as_str())) {
        return Err(invalid("badge", "unknown_value"));
    }
    let terms = Terms::parse(raw.q.as_deref());
    let geo = geo(raw)?;
    let sort = sort_key(raw.sort.as_deref())?;
    if sort == SortKey::Distance && geo.is_none() {
        return Err(invalid("sort", "distance_needs_position"));
    }
    let default = PageRequest::default();
    let page = PageRequest {
        page: whole("page", raw.page.as_deref())?.unwrap_or(default.page),
        page_size: whole("pageSize", raw.page_size.as_deref())?.unwrap_or(default.page_size),
    }
    .validated()?;
    let (category, schema) = match scope {
        Some((scope, schema)) => (Some(scope), Some(schema)),
        None => (None, None),
    };
    let specs = schema.as_ref().map(|schema| schema.attributes.as_slice()).unwrap_or(&[]);
    let attributes = attribute_filters::build(specs, &raw.attributes)?;
    let money_keys = specs
        .iter()
        .filter(|spec| matches!(spec.value_type, ValueType::MoneyCdf | ValueType::RangeMoneyCdf))
        .map(|spec| spec.key.clone())
        .collect();
    Ok(SearchQuery {
        city: city.to_string(),
        lang,
        category,
        schema,
        listing_types,
        regions,
        seller: raw.seller.as_deref().map(str::trim).filter(|value| !value.is_empty()).map(str::to_string),
        price_min,
        price_max,
        usd,
        money_keys,
        posted_within,
        badges,
        terms,
        attributes,
        geo,
        sort,
        page,
    })
}

pub async fn resolve_category(pool: &PgPool, city: City, reference: &str) -> Result<(CategoryScope, Arc<EffectiveSchema>)> {
    let id = sqlx::query_scalar::<_, String>("SELECT id FROM categories WHERE id = $1 OR path = $1 LIMIT 1")
        .bind(reference.trim())
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    let schema = load_effective(pool, &id, city).await?;
    let scope = CategoryScope { id: schema.category.id.clone(), path: schema.category.path.clone() };
    Ok((scope, schema))
}

pub async fn parse(pool: &PgPool, city: City, lang: String, raw: RawParams) -> Result<SearchQuery> {
    let scope = match raw.category.as_deref().map(str::trim).filter(|value| !value.is_empty()) {
        Some(reference) => Some(resolve_category(pool, city, reference).await?),
        None => None,
    };
    assemble(city.code(), lang, &raw, scope)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn raw(items: &[(&str, &str)]) -> RawParams {
        RawParams::from_pairs(items.iter().map(|(key, value)| (key.to_string(), value.to_string())).collect()).unwrap()
    }

    fn build(items: &[(&str, &str)]) -> Result<SearchQuery> {
        assemble("GOMA", "en".to_string(), &raw(items), None)
    }

    #[test]
    fn defaults_are_relevance_and_first_page() {
        let query = build(&[]).unwrap();
        assert_eq!(query.sort, SortKey::Relevance);
        assert_eq!(query.page.page, 1);
        assert!(query.listing_types.is_empty());
    }

    #[test]
    fn type_price_and_page_are_validated() {
        assert!(build(&[("type", "WANTED")]).is_ok());
        assert!(build(&[("type", "BARTER")]).is_err());
        assert!(build(&[("price_min", "10"), ("price_max", "5")]).is_err());
        assert!(build(&[("page", "0")]).is_err());
        assert!(build(&[("pageSize", "500")]).is_err());
        assert_eq!(build(&[("page", "3"), ("pageSize", "10")]).unwrap().page.offset(), 20);
    }

    #[test]
    fn distance_sort_needs_a_position() {
        assert!(build(&[("sort", "distance")]).is_err());
        let query = build(&[("sort", "distance"), ("lat", "-1.67"), ("lon", "29.22"), ("radius_km", "5")]).unwrap();
        assert_eq!(query.sort, SortKey::Distance);
        assert_eq!(query.geo.unwrap().radius_km, Some(5.0));
    }

    #[test]
    fn geo_must_be_complete_and_in_range() {
        assert!(build(&[("lat", "-1.6")]).is_err());
        assert!(build(&[("radius_km", "5")]).is_err());
        assert!(build(&[("lat", "95"), ("lon", "10")]).is_err());
        assert!(build(&[("lat", "1"), ("lon", "10"), ("radius_km", "9000")]).is_err());
    }

    #[test]
    fn unknown_sort_and_attribute_keys_without_category_fail() {
        assert!(build(&[("sort", "random")]).is_err());
        assert!(build(&[("bedrooms", "2")]).is_err());
    }

    #[test]
    fn search_text_becomes_terms() {
        let query = build(&[("q", "Toyota Hilux")]).unwrap();
        assert_eq!(query.terms.unwrap().tokens, vec!["toyota", "hilux"]);
    }
}
