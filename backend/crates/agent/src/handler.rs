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
use crate::service;
use crate::types::{AgentAnswerInput, AgentCreateTaskInput, AgentTaskDetailView, AgentTaskListQuery, AgentTaskView};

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
