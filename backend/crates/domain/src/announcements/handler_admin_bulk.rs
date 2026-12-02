use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::bulk_types::{BulkDecisionInput, BulkDecisionResult};
use super::extract;
use super::service_bulk;

#[utoipa::path(
    post, path = "/api/admin/listings/bulk-decision", operation_id = "admin_offers_bulk_decide", tag = "announcements",
    request_body = BulkDecisionInput,
    responses((status = 200, body = Envelope<BulkDecisionResult>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn bulk_decide<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Json<BulkDecisionInput>, JsonRejection>,
) -> Result<Json<Envelope<BulkDecisionResult>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_bulk::bulk_decide(state.kernel(), &actor, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
