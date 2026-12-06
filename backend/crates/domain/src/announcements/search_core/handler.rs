use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::backend::SearchBackend;
use super::sql_backend::SqlSearchBackend;
use super::types::{FacetResponse, ListingCard, SuggestResponse};
use super::service;
use crate::announcements::extract;
use kernel::paging::Page;

type Pairs = std::result::Result<Query<Vec<(String, String)>>, QueryRejection>;

#[utoipa::path(
    get, path = "/api/public/listings", operation_id = "public_listings_search", tag = "listings",
    params(
        ("q" = Option<String>, Query), ("type" = Option<String>, Query), ("category" = Option<String>, Query),
        ("region" = Option<String>, Query), ("seller" = Option<String>, Query), ("price_min" = Option<i64>, Query), ("price_max" = Option<i64>, Query), ("currency" = Option<String>, Query),
        ("posted_within" = Option<u32>, Query), ("badge" = Option<String>, Query),
        ("sort" = Option<String>, Query), ("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query),
        ("lat" = Option<f64>, Query), ("lon" = Option<f64>, Query), ("radius_km" = Option<f64>, Query),
        ("lang" = Option<String>, Query)
    ),
    responses((status = 200, body = Envelope<Page<ListingCard>>), (status = 400, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: Pairs,
) -> Result<Json<Envelope<Page<ListingCard>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let pairs = extract::query(query)?;
    let search = service::search_query(state.kernel(), city, &headers, pairs).await?;
    let data = SqlSearchBackend::new(state.kernel()).search(&search).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/listings/facets", operation_id = "public_listings_facets", tag = "listings",
    params(
        ("q" = Option<String>, Query), ("type" = Option<String>, Query), ("category" = Option<String>, Query),
        ("region" = Option<String>, Query), ("price_min" = Option<i64>, Query), ("price_max" = Option<i64>, Query), ("currency" = Option<String>, Query),
        ("posted_within" = Option<u32>, Query), ("badge" = Option<String>, Query),
        ("lat" = Option<f64>, Query), ("lon" = Option<f64>, Query), ("radius_km" = Option<f64>, Query),
        ("lang" = Option<String>, Query)
    ),
    responses((status = 200, body = Envelope<FacetResponse>), (status = 400, body = ErrorBody))
)]
pub async fn facets<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: Pairs,
) -> Result<Json<Envelope<FacetResponse>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let pairs = extract::query(query)?;
    let search = service::search_query(state.kernel(), city, &headers, pairs).await?;
    let data = SqlSearchBackend::new(state.kernel()).facets(&search).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/listings/suggest", operation_id = "public_listings_suggest", tag = "listings",
    params(
        ("q" = Option<String>, Query), ("category" = Option<String>, Query), ("city" = Option<String>, Query),
        ("lang" = Option<String>, Query)
    ),
    responses((status = 200, body = Envelope<SuggestResponse>), (status = 400, body = ErrorBody))
)]
pub async fn suggest<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: Pairs,
) -> Result<Json<Envelope<SuggestResponse>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let pairs = extract::query(query)?;
    let data = match service::suggest_query(state.kernel().db.pool(), city, &headers, pairs).await? {
        Some(request) => SqlSearchBackend::new(state.kernel()).suggest(&request).await?,
        None => SuggestResponse::default(),
    };
    Ok(Json(Envelope::ok(data, request_id)))
}
