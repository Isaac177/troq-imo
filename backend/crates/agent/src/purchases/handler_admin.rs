use axum::extract::State;
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use crate::http::{paging, Params};
use super::service_admin;
use super::types::{AgentAdminPackView, AgentPurchaseAdminQuery, AgentPurchaseView};

#[utoipa::path(
    get, path = "/api/admin/agent-credit-packs", operation_id = "admin_agent_credit_packs_list",
    responses((status = 200, body = Envelope<Vec<AgentAdminPackView>>), (status = 403, body = ErrorBody))
)]
pub async fn packs<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<Vec<AgentAdminPackView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_admin::packs(state.kernel(), &actor).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/agent-credit-purchases", operation_id = "admin_agent_credit_purchases_list",
    params(AgentPurchaseAdminQuery),
    responses((status = 200, body = Envelope<Page<AgentPurchaseView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentPurchaseAdminQuery>,
) -> Result<Json<Envelope<Page<AgentPurchaseView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service_admin::list(state.kernel(), &actor, query, page).await?, request_id)))
}
