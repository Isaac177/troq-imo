use axum::extract::State;
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use crate::field_assist;
use crate::field_assist_types::{AgentFieldAssistInput, AgentFieldAssistView};
use crate::http::JsonBody;

#[utoipa::path(
    post, path = "/api/owner/agent/field-assist", operation_id = "owner_agent_field_assist",
    request_body = AgentFieldAssistInput,
    responses((status = 200, body = Envelope<AgentFieldAssistView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn field_assist<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<AgentFieldAssistInput>,
) -> Result<Json<Envelope<AgentFieldAssistView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(field_assist::assist(state.kernel(), &actor, input).await?, request_id)))
}
