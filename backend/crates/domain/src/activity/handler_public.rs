use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, State};
use kernel::auth::RequestId;
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;

use super::types::{IngestInput, IngestResult};
use super::{ingest, maintenance};

#[utoipa::path(
    post, path = "/api/public/activity/events", operation_id = "public_activity_ingest", tag = "activity",
    request_body = IngestInput,
    responses((status = 200, body = Envelope<IngestResult>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody), (status = 429, body = ErrorBody))
)]
pub async fn ingest_events<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    input: std::result::Result<Json<IngestInput>, JsonRejection>,
) -> Result<Json<Envelope<IngestResult>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Json(input) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    let pool = state.kernel().db.pool().clone();
    let result = ingest::ingest(&pool, input).await?;
    if maintenance::due() {
        tokio::spawn(async move {
            let _ = maintenance::run(&pool).await;
        });
    }
    Ok(Json(Envelope::ok(result, request_id)))
}
