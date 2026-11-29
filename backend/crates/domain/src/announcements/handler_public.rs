use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::Json;
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::public_view::{PublicOfferDetail, PublicOfferItem};
use super::service_public;
use super::types::PublicOfferQuery;

#[utoipa::path(
    get, path = "/api/public/offers", operation_id = "public_offers_list", tag = "announcements",
    params(PublicOfferQuery),
    responses((status = 200, body = Envelope<Page<PublicOfferItem>>), (status = 400, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<PublicOfferQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<PublicOfferItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_public::list(state.kernel(), city, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/offers/{offerId}", operation_id = "public_offers_get", tag = "announcements",
    params(("offerId" = String, Path)),
    responses((status = 200, body = Envelope<PublicOfferDetail>), (status = 404, body = ErrorBody))
)]
pub async fn detail<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
) -> Result<Json<Envelope<PublicOfferDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_public::detail(state.kernel(), city, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
