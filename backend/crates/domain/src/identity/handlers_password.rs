use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, State};
use kernel::auth::{ClientIp, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::KernelState;

use super::api_types::{IssueOtpInput, MessageResponse, OtpChannelResponse, ProofResponse, ResetPasswordRequest, VerifyOtpInput};
use super::auth_guard;
use super::bot_challenge::BotFields;
use super::handlers_public::{body, channel, channel_name, language};
use super::password_reset::{self, ResetAttempt};
use super::registration_otp::OTP_TTL_SECONDS;
use crate::notifications::NotificationsConfig;

#[utoipa::path(
    post, path = "/api/public/auth/password/forgot", operation_id = "auth_password_forgot",
    request_body = IssueOtpInput,
    responses((status = 200, body = Envelope<OtpChannelResponse>), (status = 400, body = ErrorBody), (status = 429, body = ErrorBody))
)]
pub async fn forgot<S>(
    State(state): State<S>,
    RequestId(id): RequestId,
    ClientIp(ip): ClientIp,
    input: std::result::Result<Json<IssueOtpInput>, JsonRejection>,
) -> Result<Json<Envelope<OtpChannelResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = body(input)?;
    let channel = channel(&input.channel)?;
    let key = state.kernel().config.otp_signing_key.as_bytes();
    let bot = BotFields { token: input.bot_token.clone(), solution: input.bot_solution.clone(), honeypot: input.website.clone() };
    auth_guard::before_otp(state.kernel().db.pool(), key, &ip, &input.contact, &bot).await?;
    password_reset::issue_reset_otp(
        state.kernel().db.pool(),
        &NotificationsConfig::from_env(),
        key,
        channel,
        &input.contact,
        &language(input.language.as_deref()),
    )
    .await?;
    Ok(Json(Envelope::ok(OtpChannelResponse { channel: channel_name(channel).into(), expires_in_seconds: OTP_TTL_SECONDS }, id)))
}

#[utoipa::path(
    post, path = "/api/public/auth/password/verify", operation_id = "auth_password_verify",
    request_body = VerifyOtpInput,
    responses((status = 200, body = Envelope<ProofResponse>), (status = 400, body = ErrorBody))
)]
pub async fn verify<S>(
    State(state): State<S>,
    RequestId(id): RequestId,
    ClientIp(ip): ClientIp,
    input: std::result::Result<Json<VerifyOtpInput>, JsonRejection>,
) -> Result<Json<Envelope<ProofResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = body(input)?;
    let channel = channel(&input.channel)?;
    auth_guard::before_verify(state.kernel().db.pool(), &ip).await?;
    let proof = password_reset::verify_reset_otp(
        state.kernel().db.pool(),
        state.kernel().config.otp_signing_key.as_bytes(),
        channel,
        &input.contact,
        &input.code,
    )
    .await?;
    Ok(Json(Envelope::ok(ProofResponse { proof }, id)))
}

#[utoipa::path(
    post, path = "/api/public/auth/password/reset", operation_id = "auth_password_reset",
    request_body = ResetPasswordRequest,
    responses((status = 200, body = Envelope<MessageResponse>), (status = 400, body = ErrorBody), (status = 429, body = ErrorBody))
)]
pub async fn reset<S>(
    State(state): State<S>,
    RequestId(id): RequestId,
    ClientIp(ip): ClientIp,
    input: std::result::Result<Json<ResetPasswordRequest>, JsonRejection>,
) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = body(input)?;
    let channel = channel(&input.channel)?;
    auth_guard::before_reset(state.kernel().db.pool(), &ip).await?;
    let language = language(input.language.as_deref());
    password_reset::reset_password(
        state.kernel().db.pool(),
        &NotificationsConfig::from_env(),
        state.kernel().config.otp_signing_key.as_bytes(),
        ResetAttempt { channel, contact: &input.contact, proof: &input.proof, password: &input.password, language: &language },
    )
    .await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "identity.password.reset".into() }, id)))
}
