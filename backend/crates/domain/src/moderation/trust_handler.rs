use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::trust_service as service;
use super::trust_types::{EventQuery, LimitInput, ReasonQuery, ReportReasonView, RevokeInput, StrikeInput, TrustEventView, TrustView, VerificationInput};

#[utoipa::path(
    get, path = "/api/admin/trust/owners/{ownerId}", operation_id = "admin_trust_get", tag = "moderation",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<TrustView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
) -> Result<Json<Envelope<TrustView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::get(state.kernel(), &actor, &owner_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/trust/owners/{ownerId}/events", operation_id = "admin_trust_events", tag = "moderation",
    params(("ownerId" = String, Path), EventQuery),
    responses((status = 200, body = Envelope<Page<TrustEventView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn events<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    query: std::result::Result<Query<EventQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<TrustEventView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::events(state.kernel(), &actor, &owner_id, query.kind.as_deref(), page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trust/owners/{ownerId}/verification", operation_id = "admin_trust_verification", tag = "moderation",
    params(("ownerId" = String, Path)), request_body = VerificationInput,
    responses((status = 200, body = Envelope<TrustView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn verification<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    body: std::result::Result<Json<VerificationInput>, JsonRejection>,
) -> Result<Json<Envelope<TrustView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::set_verification(state.kernel(), &actor, &owner_id, extract::body(body)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trust/owners/{ownerId}/strikes", operation_id = "admin_trust_strike_add", tag = "moderation",
    params(("ownerId" = String, Path)), request_body = StrikeInput,
    responses((status = 200, body = Envelope<TrustView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn strike_add<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    body: std::result::Result<Json<StrikeInput>, JsonRejection>,
) -> Result<Json<Envelope<TrustView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::add_strike(state.kernel(), &actor, &owner_id, extract::body(body)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trust/strikes/{strikeId}/revoke", operation_id = "admin_trust_strike_revoke", tag = "moderation",
    params(("strikeId" = String, Path)), request_body = RevokeInput,
    responses((status = 200, body = Envelope<TrustView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn strike_revoke<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(strike_id): Path<String>,
    body: std::result::Result<Json<RevokeInput>, JsonRejection>,
) -> Result<Json<Envelope<TrustView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::revoke_strike(state.kernel(), &actor, &strike_id, extract::body(body)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trust/owners/{ownerId}/limit", operation_id = "admin_trust_limit", tag = "moderation",
    params(("ownerId" = String, Path)), request_body = LimitInput,
    responses((status = 200, body = Envelope<TrustView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn limit<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    body: std::result::Result<Json<LimitInput>, JsonRejection>,
) -> Result<Json<Envelope<TrustView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::set_limit(state.kernel(), &actor, &owner_id, extract::body(body)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/report-reasons", operation_id = "report_reasons_list", tag = "moderation",
    params(ReasonQuery),
    responses((status = 200, body = Envelope<Vec<ReportReasonView>>), (status = 400, body = ErrorBody))
)]
pub async fn reasons<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<ReasonQuery>, QueryRejection>,
) -> Result<Json<Envelope<Vec<ReportReasonView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let data = super::trust_queries::reasons(state.kernel().db.pool(), query.category_id.as_deref()).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
