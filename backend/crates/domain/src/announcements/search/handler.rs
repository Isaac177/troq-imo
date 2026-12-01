use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, State};
use axum::Json;
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::super::extract;
use super::service;
use super::types::{OfferSuggestions, SuggestQuery};

#[utoipa::path(
    get, path = "/api/public/offers/suggest", operation_id = "public_offers_suggest", tag = "announcements",
    params(SuggestQuery),
    responses((status = 200, body = Envelope<OfferSuggestions>), (status = 400, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<SuggestQuery>, QueryRejection>,
) -> Result<Json<Envelope<OfferSuggestions>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let data = service::suggest(state.kernel(), city, query.q).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
