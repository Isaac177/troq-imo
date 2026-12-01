use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service;
use super::types::{ImageView, SetImageInput};

fn body(input: std::result::Result<Json<SetImageInput>, JsonRejection>) -> Result<SetImageInput> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    put, path = "/api/guest/profile/avatar", operation_id = "guest_avatar_set", tag = "profile",
    request_body = SetImageInput,
    responses((status = 200, body = Envelope<ImageView>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody))
)]
pub async fn set_avatar<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Json<SetImageInput>, JsonRejection>) -> Result<Json<Envelope<ImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::set_user_avatar(state.kernel(), &actor, body(input)?).await?, id)))
}

#[utoipa::path(
    delete, path = "/api/guest/profile/avatar", operation_id = "guest_avatar_remove", tag = "profile",
    responses((status = 200, body = Envelope<ImageView>), (status = 401, body = ErrorBody))
)]
pub async fn remove_avatar<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId) -> Result<Json<Envelope<ImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::remove_user_avatar(state.kernel(), &actor).await?, id)))
}

#[utoipa::path(
    put, path = "/api/owner/owners/{ownerId}/logo", operation_id = "owner_logo_set", tag = "profile",
    params(("ownerId" = String, Path)), request_body = SetImageInput,
    responses((status = 200, body = Envelope<ImageView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_logo<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>, input: std::result::Result<Json<SetImageInput>, JsonRejection>) -> Result<Json<Envelope<ImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::set_owner_logo(state.kernel(), &actor, &owner_id, body(input)?).await?, id)))
}

#[utoipa::path(
    delete, path = "/api/owner/owners/{ownerId}/logo", operation_id = "owner_logo_remove", tag = "profile",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<ImageView>), (status = 404, body = ErrorBody))
)]
pub async fn remove_logo<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>) -> Result<Json<Envelope<ImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::remove_owner_logo(state.kernel(), &actor, &owner_id).await?, id)))
}
