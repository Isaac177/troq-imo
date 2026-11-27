use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::KernelState;

use super::api_types::MessageResponse;
use super::contact_change::{self, ContactChangeInput, ContactOtpInput, PasswordChangeInput};
use crate::notifications::NotificationsConfig;

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    post, path = "/api/guest/profile/contact/otp", operation_id = "auth_contact_otp",
    request_body = ContactOtpInput,
    responses((status = 200, body = Envelope<MessageResponse>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody))
)]
pub async fn contact_otp<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Json<ContactOtpInput>, JsonRejection>) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let config = NotificationsConfig::from_env();
    contact_change::issue_contact_otp(state.kernel().db.pool(), &state.kernel().config, &config, actor.user_id().as_str(), body(input)?).await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "auth.contact_otp_sent".into() }, id)))
}

#[utoipa::path(
    patch, path = "/api/guest/profile/contact", operation_id = "auth_contact_update",
    request_body = ContactChangeInput,
    responses((status = 200, body = Envelope<MessageResponse>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody))
)]
pub async fn update_contact<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Json<ContactChangeInput>, JsonRejection>) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    contact_change::change_contact(state.kernel().db.pool(), &state.kernel().config, actor.user_id().as_str(), body(input)?).await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "auth.contact_updated".into() }, id)))
}

#[utoipa::path(
    post, path = "/api/guest/profile/password", operation_id = "auth_password_update",
    request_body = PasswordChangeInput,
    responses((status = 200, body = Envelope<MessageResponse>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody))
)]
pub async fn change_password<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Json<PasswordChangeInput>, JsonRejection>) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    contact_change::change_password(state.kernel().db.pool(), actor.user_id().as_str(), body(input)?).await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "auth.password_updated".into() }, id)))
}
