use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use crate::http::{paging, JsonBody, Params};
use super::service_adjust;
use super::service_pricing;
use super::types::*;

#[utoipa::path(
    get, path = "/api/admin/agent-pricing", operation_id = "admin_agent_pricing_get",
    responses((status = 200, body = Envelope<AgentPricingView>), (status = 403, body = ErrorBody))
)]
pub async fn pricing<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<AgentPricingView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_pricing::view(state.kernel(), &actor).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/agent-pricing", operation_id = "admin_agent_pricing_set",
    request_body = AgentPricingInput,
    responses((status = 200, body = Envelope<AgentPricingView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn set_pricing<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentPricingInput>,
) -> Result<Json<Envelope<AgentPricingView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_pricing::set(state.kernel(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/agent-owner-terms", operation_id = "admin_agent_owner_terms_list",
    params(AgentTermsQuery),
    responses((status = 200, body = Envelope<Page<AgentOwnerTermsView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn terms<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentTermsQuery>,
) -> Result<Json<Envelope<Page<AgentOwnerTermsView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service_pricing::list_terms(state.kernel(), &actor, query, page).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/agent-owner-terms/{ownerId}", operation_id = "admin_agent_owner_terms_set",
    params(("ownerId" = String, Path)), request_body = AgentOwnerTermsInput,
    responses((status = 200, body = Envelope<AgentOwnerTermsResult>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_terms<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>, JsonBody(input): JsonBody<AgentOwnerTermsInput>,
) -> Result<Json<Envelope<AgentOwnerTermsResult>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_pricing::set_terms(state.kernel(), &actor, &owner_id, input).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/agent-credit-adjustments", operation_id = "admin_agent_credit_adjust",
    request_body = AgentAdjustmentInput,
    responses((status = 200, body = Envelope<AgentAdjustmentView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn adjust<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentAdjustmentInput>,
) -> Result<Json<Envelope<AgentAdjustmentView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_adjust::adjust(state.kernel(), &actor, input).await?, request_id)))
}
