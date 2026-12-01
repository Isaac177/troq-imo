use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, State};
use axum::Json;
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::super::extract;
use super::super::types::PublicOfferQuery;
use super::service;
use super::types::OfferFacets;

#[utoipa::path(
    get, path = "/api/public/offers/facets", operation_id = "public_offers_facets", tag = "announcements",
    params(PublicOfferQuery),
    responses((status = 200, body = Envelope<OfferFacets>), (status = 400, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<PublicOfferQuery>, QueryRejection>,
) -> Result<Json<Envelope<OfferFacets>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let data = service::facets(state.kernel(), city, query).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
