use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use crate::http::{paging, JsonBody, Params};
use super::service_admin;
use super::types::{AgentAdminPackView, AgentPackUpdateInput, AgentPurchaseAdminQuery, AgentPurchaseDecisionInput, AgentPurchaseDecisionView, AgentPurchaseView};

#[utoipa::path(
    get, path = "/api/admin/agent-credit-packs", operation_id = "admin_agent_credit_packs_list",
    responses((status = 200, body = Envelope<Vec<AgentAdminPackView>>), (status = 403, body = ErrorBody))
)]
pub async fn packs<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<Vec<AgentAdminPackView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_admin::packs(state.kernel(), &actor).await?, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/agent-credit-packs/{credits}", operation_id = "admin_agent_credit_packs_update",
    params(("credits" = i32, Path)), request_body = AgentPackUpdateInput,
    responses((status = 200, body = Envelope<AgentAdminPackView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_pack<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(credits): Path<i32>, JsonBody(input): JsonBody<AgentPackUpdateInput>,
) -> Result<Json<Envelope<AgentAdminPackView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_admin::set_pack(state.kernel(), &actor, credits, input).await?, request_id)))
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

#[utoipa::path(
    post, path = "/api/admin/agent-credit-purchases/{purchaseId}/decide", operation_id = "admin_agent_credit_purchases_decide",
    params(("purchaseId" = String, Path)), request_body = AgentPurchaseDecisionInput,
    responses((status = 200, body = Envelope<AgentPurchaseDecisionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn decide<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(purchase_id): Path<String>, JsonBody(input): JsonBody<AgentPurchaseDecisionInput>,
) -> Result<Json<Envelope<AgentPurchaseDecisionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_admin::decide(state.kernel(), &actor, &purchase_id, input).await?, request_id)))
}
