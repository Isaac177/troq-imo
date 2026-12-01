use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service;
use super::types::LinkState;

#[utoipa::path(
    post, path = "/api/guest/devices/{deviceId}/link", operation_id = "guest_device_link", tag = "devices",
    params(("deviceId" = String, Path)),
    responses((status = 200, body = Envelope<LinkState>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn link<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(device_id): Path<String>) -> Result<Json<Envelope<LinkState>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::link(state.kernel(), &device_id, actor.user_id().as_str()).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/devices/{deviceId}/unlink", operation_id = "guest_device_unlink", tag = "devices",
    params(("deviceId" = String, Path)),
    responses((status = 200, body = Envelope<LinkState>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody))
)]
pub async fn unlink<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(device_id): Path<String>) -> Result<Json<Envelope<LinkState>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::unlink(state.kernel(), &device_id, actor.user_id().as_str()).await?, request_id)))
}
