use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use crate::http::JsonBody;
use crate::purchases::types::{AgentAdminPackView, AgentPackUpdateInput};
use super::service_packs;
use super::types::{AgentPackCreateInput, AgentPackOrderInput};

#[utoipa::path(
    post, path = "/api/admin/agent-credit-packs", operation_id = "admin_agent_credit_packs_create",
    request_body = AgentPackCreateInput,
    responses((status = 200, body = Envelope<AgentAdminPackView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create_pack<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentPackCreateInput>,
) -> Result<Json<Envelope<AgentAdminPackView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_packs::create(state.kernel(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/agent-credit-packs/{credits}", operation_id = "admin_agent_credit_packs_update",
    params(("credits" = i32, Path)), request_body = AgentPackUpdateInput,
    responses((status = 200, body = Envelope<AgentAdminPackView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update_pack<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(credits): Path<i32>, JsonBody(input): JsonBody<AgentPackUpdateInput>,
) -> Result<Json<Envelope<AgentAdminPackView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_packs::update(state.kernel(), &actor, credits, input).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/agent-credit-packs/order", operation_id = "admin_agent_credit_packs_order",
    request_body = AgentPackOrderInput,
    responses((status = 200, body = Envelope<Vec<AgentAdminPackView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn order_packs<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentPackOrderInput>,
) -> Result<Json<Envelope<Vec<AgentAdminPackView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service_packs::reorder(state.kernel(), &actor, input).await?, request_id)))
}
