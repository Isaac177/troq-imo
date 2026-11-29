use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service;
use super::types::{ActivityQuery, ActivityView};
use crate::properties::http::{paging, Params};

#[utoipa::path(
    get, path = "/api/owner/properties/{propertyId}/activity", operation_id = "owner_property_activity",
    params(("propertyId" = String, Path), ActivityQuery),
    responses((status = 200, body = Envelope<Page<ActivityView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Path(property_id): Path<String>, Params(query): Params<ActivityQuery>,
) -> Result<Json<Envelope<Page<ActivityView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    let result = service::list(state.kernel().db.pool(), &actor, &property_id, page).await?;
    Ok(Json(Envelope::ok(result, request_id)))
}
