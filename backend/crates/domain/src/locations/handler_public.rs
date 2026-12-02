use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::RequestId;
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::types::{LanguageQuery, PublicCityView, PublicRegionQuery, PublicRegionView};
use super::{extract, language, service_public};

#[utoipa::path(
    get, path = "/api/public/cities", operation_id = "cities_list", tag = "locations",
    params(LanguageQuery),
    responses((status = 200, body = Envelope<Vec<PublicCityView>>), (status = 400, body = ErrorBody))
)]
pub async fn cities<S>(
    State(_state): State<S>,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<LanguageQuery>, QueryRejection>,
) -> Result<Json<Envelope<Vec<PublicCityView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let language = language::resolve(query.lang.as_deref(), &headers);
    Ok(Json(Envelope::ok(service_public::cities(language), request_id)))
}

#[utoipa::path(
    get, path = "/api/public/regions", operation_id = "regions_list", tag = "locations",
    params(PublicRegionQuery),
    responses((status = 200, body = Envelope<Vec<PublicRegionView>>), (status = 400, body = ErrorBody))
)]
pub async fn regions<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<PublicRegionQuery>, QueryRejection>,
) -> Result<Json<Envelope<Vec<PublicRegionView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let language = language::resolve(query.lang.as_deref(), &headers);
    let data = service_public::regions(state.kernel().db.pool(), &query, language).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
