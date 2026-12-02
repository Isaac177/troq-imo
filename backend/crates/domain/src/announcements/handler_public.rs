use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::{OptionalActor, RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::extract;
use super::public_language::{self, LanguageQuery};
use super::public_listing_view::PublicListingDetail;
use super::service_public_listing;

#[utoipa::path(
    get, path = "/api/public/listings/{listingId}", operation_id = "public_offers_get", tag = "announcements",
    params(("listingId" = String, Path), LanguageQuery),
    responses((status = 200, body = Envelope<PublicListingDetail>), (status = 404, body = ErrorBody))
)]
pub async fn detail<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    OptionalActor(viewer): OptionalActor,
    headers: HeaderMap,
    Path(listing_id): Path<String>,
    query: std::result::Result<Query<LanguageQuery>, QueryRejection>,
) -> Result<Json<Envelope<PublicListingDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let lang = public_language::resolve(query.lang.as_deref(), &headers);
    let data = service_public_listing::detail(state.kernel(), city, &listing_id, &lang, viewer.as_ref()).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
