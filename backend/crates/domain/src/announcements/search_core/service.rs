use axum::http::HeaderMap;
use kernel::city::City;
use kernel::error::Result;
use kernel::kernel::Kernel;
use sqlx::PgPool;

use super::lang;
use super::params::RawParams;
use super::query_parse::{parse, resolve_category};
use super::terms::Terms;
use super::types::{SearchQuery, SuggestQuery};

pub async fn search_query(kernel: &Kernel, city: City, headers: &HeaderMap, pairs: Vec<(String, String)>) -> Result<SearchQuery> {
    let raw = RawParams::from_pairs(pairs)?;
    let language = lang::resolve(raw.lang.as_deref(), headers);
    parse(kernel.db.pool(), city, language, raw).await
}

pub async fn suggest_query(
    pool: &PgPool,
    city: City,
    headers: &HeaderMap,
    pairs: Vec<(String, String)>,
) -> Result<Option<SuggestQuery>> {
    let mut text = None;
    let mut category = None;
    let mut explicit = None;
    for (key, value) in pairs {
        match key.as_str() {
            "q" => text = Some(value),
            "category" => category = Some(value),
            "lang" => explicit = Some(value),
            _ => {}
        }
    }
    let Some(terms) = Terms::parse(text.as_deref()) else { return Ok(None) };
    let scope = match category.as_deref().map(str::trim).filter(|value| !value.is_empty()) {
        Some(reference) => Some(resolve_category(pool, city, reference).await?.0),
        None => None,
    };
    Ok(Some(SuggestQuery { city: city.code().to_string(), lang: lang::resolve(explicit.as_deref(), headers), terms, category: scope }))
}
