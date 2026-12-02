use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::reasons_service as service;
use super::reasons_types::{AdminReasonQuery, AdminReasonView, ReasonInput};

#[utoipa::path(
    get, path = "/api/admin/report-reasons", operation_id = "admin_report_reasons_list", tag = "moderation",
    params(AdminReasonQuery),
    responses((status = 200, body = Envelope<Page<AdminReasonView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, query: std::result::Result<Query<AdminReasonQuery>, QueryRejection>) -> Result<Json<Envelope<Page<AdminReasonView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service::list(state.kernel().db.pool(), &actor, query.search, query.status, page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/report-reasons", operation_id = "admin_report_reasons_create", tag = "moderation",
    request_body = ReasonInput,
    responses((status = 200, body = Envelope<AdminReasonView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, body: std::result::Result<Json<ReasonInput>, JsonRejection>) -> Result<Json<Envelope<AdminReasonView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::create(state.kernel().db.pool(), &actor, extract::body(body)?).await?, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/report-reasons/{code}", operation_id = "admin_report_reasons_update", tag = "moderation",
    params(("code" = String, Path)), request_body = ReasonInput,
    responses((status = 200, body = Envelope<AdminReasonView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(code): Path<String>, body: std::result::Result<Json<ReasonInput>, JsonRejection>) -> Result<Json<Envelope<AdminReasonView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::update(state.kernel().db.pool(), &actor, &code, extract::body(body)?).await?, request_id)))
}
