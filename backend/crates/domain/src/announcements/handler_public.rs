use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::public_language::{self, LanguageQuery};
use super::public_listing_view::{PublicListingDetail, PublicListingItem};
use super::service_public_listing;
use super::types::ListingListQuery;

#[utoipa::path(
    get, path = "/api/public/listings", operation_id = "public_offers_list", tag = "announcements",
    params(ListingListQuery),
    responses((status = 200, body = Envelope<Page<PublicListingItem>>), (status = 400, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<ListingListQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<PublicListingItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let lang = public_language::resolve(None, &headers);
    let data = service_public_listing::list(state.kernel(), city, query, page, &lang).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/listings/{listingId}", operation_id = "public_offers_get", tag = "announcements",
    params(("listingId" = String, Path), LanguageQuery),
    responses((status = 200, body = Envelope<PublicListingDetail>), (status = 404, body = ErrorBody))
)]
pub async fn detail<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(listing_id): Path<String>,
    query: std::result::Result<Query<LanguageQuery>, QueryRejection>,
) -> Result<Json<Envelope<PublicListingDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let lang = public_language::resolve(query.lang.as_deref(), &headers);
    let data = service_public_listing::detail(state.kernel(), city, &listing_id, &lang).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
