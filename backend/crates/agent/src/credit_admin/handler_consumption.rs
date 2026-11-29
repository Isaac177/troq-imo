use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use crate::http::{paging, Params};
use super::service_consumption;
use super::types::AgentLedgerQuery;
use super::types_consumption::*;

#[utoipa::path(
    get, path = "/api/admin/agent-consumption/summary", operation_id = "admin_agent_consumption_summary",
    responses((status = 200, body = Envelope<AgentConsumptionSummaryView>), (status = 403, body = ErrorBody))
)]
pub async fn summary<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<AgentConsumptionSummaryView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_consumption::summary(state.kernel(), &actor).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/agent-consumption/owners", operation_id = "admin_agent_consumption_owners",
    params(AgentConsumptionQuery),
    responses((status = 200, body = Envelope<Page<AgentConsumptionOwnerView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn owners<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentConsumptionQuery>,
) -> Result<Json<Envelope<Page<AgentConsumptionOwnerView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service_consumption::owners(state.kernel(), &actor, query, page).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/agent-consumption/owners/{ownerId}/ledger", operation_id = "admin_agent_consumption_ledger",
    params(("ownerId" = String, Path), AgentLedgerQuery),
    responses((status = 200, body = Envelope<Page<AgentLedgerRowView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn ledger<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>, Params(query): Params<AgentLedgerQuery>,
) -> Result<Json<Envelope<Page<AgentLedgerRowView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service_consumption::ledger(state.kernel(), &actor, &owner_id, page).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/agent-consumption/owners/{ownerId}/tasks", operation_id = "admin_agent_consumption_tasks",
    params(("ownerId" = String, Path), AgentLedgerQuery),
    responses((status = 200, body = Envelope<Page<AgentConsumptionTaskView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn tasks<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>, Params(query): Params<AgentLedgerQuery>,
) -> Result<Json<Envelope<Page<AgentConsumptionTaskView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service_consumption::tasks(state.kernel(), &actor, &owner_id, page).await?, request_id)))
}
