use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::access;
use super::safety_service;
use super::safety_types::{BlockView, ChatReportDetail, ChatReportView, ReportInput, ReportQuery, ResolveReport};
use super::support::{body, query};
use super::types::ScopeQuery;

#[utoipa::path(
    post, path = "/api/guest/chat/conversations/{conversationId}/block", operation_id = "guest_chat_block", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery),
    responses((status = 200, body = Envelope<BlockView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn guest_block<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
) -> Result<Json<Envelope<BlockView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    query(scope)?;
    let viewer = access::guest(&actor);
    Ok(Json(Envelope::ok(safety_service::block(state.kernel(), &viewer, &conversation_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/chat/conversations/{conversationId}/unblock", operation_id = "guest_chat_unblock", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery),
    responses((status = 200, body = Envelope<BlockView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn guest_unblock<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
) -> Result<Json<Envelope<BlockView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    query(scope)?;
    let viewer = access::guest(&actor);
    Ok(Json(Envelope::ok(safety_service::unblock(state.kernel(), &viewer, &conversation_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/chat/conversations/{conversationId}/report", operation_id = "guest_chat_report", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery), request_body = ReportInput,
    responses((status = 200, body = Envelope<ChatReportView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn guest_report<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
    input: std::result::Result<Json<ReportInput>, JsonRejection>,
) -> Result<Json<Envelope<ChatReportView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    query(scope)?;
    let viewer = access::guest(&actor);
    let input = body(input)?;
    Ok(Json(Envelope::ok(safety_service::report(state.kernel(), &viewer, &conversation_id, input).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/chat/conversations/{conversationId}/block", operation_id = "owner_chat_block", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery),
    responses((status = 200, body = Envelope<BlockView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn owner_block<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
) -> Result<Json<Envelope<BlockView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let scope = query(scope)?;
    let viewer = access::owner(&actor, scope.owner_id.as_deref())?;
    Ok(Json(Envelope::ok(safety_service::block(state.kernel(), &viewer, &conversation_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/chat/conversations/{conversationId}/unblock", operation_id = "owner_chat_unblock", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery),
    responses((status = 200, body = Envelope<BlockView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn owner_unblock<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
) -> Result<Json<Envelope<BlockView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let scope = query(scope)?;
    let viewer = access::owner(&actor, scope.owner_id.as_deref())?;
    Ok(Json(Envelope::ok(safety_service::unblock(state.kernel(), &viewer, &conversation_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/chat/conversations/{conversationId}/report", operation_id = "owner_chat_report", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery), request_body = ReportInput,
    responses((status = 200, body = Envelope<ChatReportView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn owner_report<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
    input: std::result::Result<Json<ReportInput>, JsonRejection>,
) -> Result<Json<Envelope<ChatReportView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let scope = query(scope)?;
    let viewer = access::owner(&actor, scope.owner_id.as_deref())?;
    let input = body(input)?;
    Ok(Json(Envelope::ok(safety_service::report(state.kernel(), &viewer, &conversation_id, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/chat/reports", operation_id = "admin_chat_reports", tag = "chat",
    params(ReportQuery),
    responses((status = 200, body = Envelope<Page<ChatReportView>>), (status = 403, body = ErrorBody))
)]
pub async fn admin_reports<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Query<ReportQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<ChatReportView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = query(input)?;
    Ok(Json(Envelope::ok(safety_service::list_reports(state.kernel(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/chat/reports/{reportId}", operation_id = "admin_chat_report_detail", tag = "chat",
    params(("reportId" = String, Path)),
    responses((status = 200, body = Envelope<ChatReportDetail>), (status = 404, body = ErrorBody))
)]
pub async fn admin_report_detail<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(report_id): Path<String>,
) -> Result<Json<Envelope<ChatReportDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Ok(Json(Envelope::ok(safety_service::report_detail(state.kernel(), &actor, &report_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/chat/reports/{reportId}/resolve", operation_id = "admin_chat_report_resolve", tag = "chat",
    params(("reportId" = String, Path)), request_body = ResolveReport,
    responses((status = 200, body = Envelope<ChatReportView>), (status = 404, body = ErrorBody))
)]
pub async fn admin_report_resolve<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(report_id): Path<String>,
    input: std::result::Result<Json<ResolveReport>, JsonRejection>,
) -> Result<Json<Envelope<ChatReportView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = body(input)?;
    Ok(Json(Envelope::ok(safety_service::resolve_report(state.kernel(), &actor, &report_id, &input.status).await?, request_id)))
}
