use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::access::scoped;
use super::service;
use super::types::{PropertyMediaView, ReorderMediaInput};
use crate::properties::http::JsonBody;

type Reply<T> = Result<Json<Envelope<T>>>;

#[utoipa::path(
    post, path = "/api/owner/properties/{propertyId}/media/reorder", operation_id = "owner_property_media_reorder",
    params(("propertyId" = String, Path)), request_body = ReorderMediaInput,
    responses((status = 200, body = Envelope<Vec<PropertyMediaView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn owner_reorder<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path(id): Path<String>,
    JsonBody(input): JsonBody<ReorderMediaInput>,
) -> Reply<Vec<PropertyMediaView>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let scope = scoped(state.kernel().db.pool(), &actor, &id, true, false).await?;
    Ok(Json(Envelope::ok(
        service::reorder(state.kernel().db.pool(), &actor, scope.target(), input).await?,
        rid,
    )))
}

#[utoipa::path(
    post, path = "/api/admin/properties/{propertyId}/media/reorder", operation_id = "admin_property_media_reorder",
    params(("propertyId" = String, Path)), request_body = ReorderMediaInput,
    responses((status = 200, body = Envelope<Vec<PropertyMediaView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn admin_reorder<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path(id): Path<String>,
    JsonBody(input): JsonBody<ReorderMediaInput>,
) -> Reply<Vec<PropertyMediaView>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let scope = scoped(state.kernel().db.pool(), &actor, &id, true, true).await?;
    Ok(Json(Envelope::ok(
        service::reorder(state.kernel().db.pool(), &actor, scope.target(), input).await?,
        rid,
    )))
}
