use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;
use serde::Serialize;
use utoipa::ToSchema;

use crate::config::AgentConfig;
use crate::http::{paging, JsonBody, Params};
use crate::{service, service_extra};
use crate::types::{AgentBatchInput, AgentForgottenView, AgentRejectInput, AgentUsageQuery, AgentUsageView, AgentEvidenceAckView, EvidenceQuery, AgentEvidenceView, AgentAnswerInput, AgentCreateTaskInput, AgentTaskDetailView, AgentTaskListQuery, AgentTaskView};

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentStatusView {
    pub configured: bool,
}

#[utoipa::path(
    get, path = "/api/owner/agent/status", operation_id = "owner_agent_status",
    responses((status = 200, body = Envelope<AgentStatusView>), (status = 403, body = ErrorBody))
)]
pub async fn status<S>(State(_state): State<S>, _actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<AgentStatusView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(AgentStatusView { configured: AgentConfig::from_env().configured() }, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/agent/tasks", operation_id = "owner_agent_tasks_list",
    params(AgentTaskListQuery),
    responses((status = 200, body = Envelope<Page<AgentTaskView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentTaskListQuery>,
) -> Result<Json<Envelope<Page<AgentTaskView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service::list(state.kernel(), &actor, query, page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/tasks", operation_id = "owner_agent_tasks_create",
    request_body = AgentCreateTaskInput,
    responses((status = 200, body = Envelope<AgentTaskView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentCreateTaskInput>,
) -> Result<Json<Envelope<AgentTaskView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::create(state.kernel(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/agent/tasks/{taskId}", operation_id = "owner_agent_tasks_get",
    params(("taskId" = String, Path)),
    responses((status = 200, body = Envelope<AgentTaskDetailView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(task_id): Path<String>,
) -> Result<Json<Envelope<AgentTaskDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::detail(state.kernel(), &actor, &task_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/tasks/{taskId}/answers", operation_id = "owner_agent_tasks_answer",
    params(("taskId" = String, Path)), request_body = AgentAnswerInput,
    responses((status = 200, body = Envelope<AgentTaskDetailView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn answer<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(task_id): Path<String>, JsonBody(input): JsonBody<AgentAnswerInput>,
) -> Result<Json<Envelope<AgentTaskDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::answer(state.kernel(), &actor, &task_id, input).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/tasks/{taskId}/cancel", operation_id = "owner_agent_tasks_cancel",
    params(("taskId" = String, Path)),
    responses((status = 200, body = Envelope<AgentTaskDetailView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn cancel<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(task_id): Path<String>,
) -> Result<Json<Envelope<AgentTaskDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::cancel(state.kernel(), &actor, &task_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/tasks/{taskId}/retry", operation_id = "owner_agent_tasks_retry",
    params(("taskId" = String, Path)),
    responses((status = 200, body = Envelope<AgentTaskDetailView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn retry<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(task_id): Path<String>,
) -> Result<Json<Envelope<AgentTaskDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::retry(state.kernel(), &actor, &task_id).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/agent/evidence", operation_id = "owner_agent_evidence_list",
    params(EvidenceQuery),
    responses((status = 200, body = Envelope<Vec<AgentEvidenceView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn evidence<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<EvidenceQuery>,
) -> Result<Json<Envelope<Vec<AgentEvidenceView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::record_evidence(state.kernel(), &actor, query).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/evidence/{evidenceId}/confirm", operation_id = "owner_agent_evidence_confirm",
    params(("evidenceId" = String, Path)),
    responses((status = 200, body = Envelope<AgentEvidenceAckView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn confirm<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(evidence_id): Path<String>,
) -> Result<Json<Envelope<AgentEvidenceAckView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::confirm_evidence(state.kernel(), &actor, &evidence_id).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/evidence/{evidenceId}/reject", operation_id = "owner_agent_evidence_reject",
    params(("evidenceId" = String, Path)), request_body = AgentRejectInput,
    responses((status = 200, body = Envelope<AgentEvidenceAckView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn reject<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(evidence_id): Path<String>, JsonBody(input): JsonBody<AgentRejectInput>,
) -> Result<Json<Envelope<AgentEvidenceAckView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::reject_evidence(state.kernel(), &actor, &evidence_id, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/agent/usage", operation_id = "owner_agent_usage",
    params(AgentUsageQuery),
    responses((status = 200, body = Envelope<AgentUsageView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn usage<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentUsageQuery>,
) -> Result<Json<Envelope<AgentUsageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_extra::usage(state.kernel(), &actor, query).await?, request_id)))
}

#[utoipa::path(
    delete, path = "/api/owner/agent/tasks/{taskId}", operation_id = "owner_agent_tasks_forget",
    params(("taskId" = String, Path)),
    responses((status = 200, body = Envelope<AgentForgottenView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn forget<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(task_id): Path<String>,
) -> Result<Json<Envelope<AgentForgottenView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    service_extra::forget(state.kernel(), &actor, &task_id).await?;
    Ok(Json(Envelope::ok(AgentForgottenView { id: task_id }, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/tasks/batch", operation_id = "owner_agent_tasks_batch",
    request_body = AgentBatchInput,
    responses((status = 200, body = Envelope<Vec<AgentTaskView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn batch<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentBatchInput>,
) -> Result<Json<Envelope<Vec<AgentTaskView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_extra::create_batch(state.kernel(), &actor, input).await?, request_id)))
}
