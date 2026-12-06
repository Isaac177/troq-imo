use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::{Page, PageRequest};

use super::types::{CleanupInput, CleanupScanQuery, CleanupScanView, DeleteInput, PurgeInput, PurgeReport, TrashActionView, TrashItemView, TrashQuery};
use super::{cleanup, service};

fn query<T>(result: std::result::Result<Query<T>, QueryRejection>) -> Result<T> {
    result.map(|Query(value)| value).map_err(|_| kernel::error::Error::bad_request(kernel::error::codes::MALFORMED_REQUEST))
}

fn body<T>(result: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    result.map(|Json(value)| value).map_err(|_| kernel::error::Error::bad_request(kernel::error::codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    get, path = "/api/admin/trash", operation_id = "admin_trash_list", tag = "trash",
    params(TrashQuery),
    responses((status = 200, body = Envelope<Page<TrashItemView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, params: std::result::Result<Query<TrashQuery>, QueryRejection>) -> Result<Json<Envelope<Page<TrashItemView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let params = query(params)?;
    let default = PageRequest::default();
    let page = PageRequest { page: params.page.unwrap_or(default.page), page_size: params.page_size.unwrap_or(default.page_size) };
    Ok(Json(Envelope::ok(service::list(state.kernel().db.pool(), &actor, params.kind.as_deref(), params.q.as_deref(), page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trash/{kind}/{id}", operation_id = "admin_trash_delete", tag = "trash",
    params(("kind" = String, Path), ("id" = String, Path)), request_body = DeleteInput,
    responses((status = 200, body = Envelope<TrashActionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn delete<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path((kind, id)): Path<(String, String)>, input: std::result::Result<Json<DeleteInput>, JsonRejection>) -> Result<Json<Envelope<TrashActionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = body(input)?;
    Ok(Json(Envelope::ok(service::soft_delete(state.kernel().db.pool(), &actor, &kind, &id, &input.reason).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trash/{kind}/{id}/restore", operation_id = "admin_trash_restore", tag = "trash",
    params(("kind" = String, Path), ("id" = String, Path)),
    responses((status = 200, body = Envelope<TrashActionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn restore<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path((kind, id)): Path<(String, String)>) -> Result<Json<Envelope<TrashActionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::restore(state.kernel().db.pool(), &actor, &kind, &id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/trash/{kind}/{id}/purge", operation_id = "admin_trash_purge", tag = "trash",
    params(("kind" = String, Path), ("id" = String, Path)), request_body = PurgeInput,
    responses((status = 200, body = Envelope<PurgeReport>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn purge<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path((kind, id)): Path<(String, String)>, input: std::result::Result<Json<PurgeInput>, JsonRejection>) -> Result<Json<Envelope<PurgeReport>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = body(input)?;
    let kernel = state.kernel();
    let report = service::purge(kernel.db.pool(), &kernel.storage, &actor, &kind, &id, input.reason.as_deref(), input.dry_run.unwrap_or(false)).await?;
    Ok(Json(Envelope::ok(report, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/data-cleanup/scan", operation_id = "admin_data_cleanup_scan", tag = "trash",
    params(CleanupScanQuery),
    responses((status = 200, body = Envelope<CleanupScanView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn scan<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, params: std::result::Result<Query<CleanupScanQuery>, QueryRejection>) -> Result<Json<Envelope<CleanupScanView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let params = query(params)?;
    Ok(Json(Envelope::ok(cleanup::scan(state.kernel().db.pool(), &actor, params.prefix.as_deref()).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/data-cleanup/preview", operation_id = "admin_data_cleanup_preview", tag = "trash",
    request_body = CleanupInput,
    responses((status = 200, body = Envelope<PurgeReport>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn preview<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, input: std::result::Result<Json<CleanupInput>, JsonRejection>) -> Result<Json<Envelope<PurgeReport>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let kernel = state.kernel();
    Ok(Json(Envelope::ok(cleanup::run(kernel.db.pool(), &kernel.storage, &actor, body(input)?, true).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/data-cleanup/run", operation_id = "admin_data_cleanup_run", tag = "trash",
    request_body = CleanupInput,
    responses((status = 200, body = Envelope<PurgeReport>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn run<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, input: std::result::Result<Json<CleanupInput>, JsonRejection>) -> Result<Json<Envelope<PurgeReport>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let kernel = state.kernel();
    Ok(Json(Envelope::ok(cleanup::run(kernel.db.pool(), &kernel.storage, &actor, body(input)?, false).await?, request_id)))
}
