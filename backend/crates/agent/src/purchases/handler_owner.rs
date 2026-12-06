use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use crate::http::{paging, JsonBody, Params};
use super::service_owner;
use super::types::{AgentCreditOffersView, AgentPackQuery, AgentPurchaseInput, AgentPurchaseQuery, AgentPurchaseView};

#[utoipa::path(
    get, path = "/api/owner/agent/credit-packs", operation_id = "owner_agent_credit_packs",
    params(AgentPackQuery),
    responses((status = 200, body = Envelope<AgentCreditOffersView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn packs<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentPackQuery>,
) -> Result<Json<Envelope<AgentCreditOffersView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_owner::packs(state.kernel(), &actor, query).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/agent/credit-purchases", operation_id = "owner_agent_credit_purchases_list",
    params(AgentPurchaseQuery),
    responses((status = 200, body = Envelope<Page<AgentPurchaseView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentPurchaseQuery>,
) -> Result<Json<Envelope<Page<AgentPurchaseView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service_owner::list(state.kernel(), &actor, query, page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/credit-purchases", operation_id = "owner_agent_credit_purchases_create",
    request_body = AgentPurchaseInput,
    responses((status = 200, body = Envelope<AgentPurchaseView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentPurchaseInput>,
) -> Result<Json<Envelope<AgentPurchaseView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_owner::create(state.kernel(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/agent/credit-purchases/{purchaseId}/cancel", operation_id = "owner_agent_credit_purchases_cancel",
    params(("purchaseId" = String, Path)),
    responses((status = 200, body = Envelope<AgentPurchaseView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn cancel<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(purchase_id): Path<String>,
) -> Result<Json<Envelope<AgentPurchaseView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_owner::cancel(state.kernel(), &actor, &purchase_id).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/agent/credit-purchases/{purchaseId}", operation_id = "owner_agent_credit_purchases_check",
    params(("purchaseId" = String, Path)),
    responses((status = 200, body = Envelope<AgentPurchaseView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn check<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(purchase_id): Path<String>,
) -> Result<Json<Envelope<AgentPurchaseView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_owner::check(state.kernel(), &actor, &purchase_id).await?, request_id)))
}
