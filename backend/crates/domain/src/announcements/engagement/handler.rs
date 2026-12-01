use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use axum::http::{header, HeaderMap};
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service;
use super::types::{EngagementRecorded, RecordEngagementInput};
use crate::announcements::extract;

#[utoipa::path(
    post, path = "/api/public/offers/{offerId}/engagement", operation_id = "public_offer_engagement_record", tag = "announcements",
    params(("offerId" = String, Path)),
    request_body = RecordEngagementInput,
    responses((status = 200, body = Envelope<EngagementRecorded>), (status = 400, body = ErrorBody))
)]
pub async fn record<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(offer_id): Path<String>,
    input: std::result::Result<Json<RecordEngagementInput>, JsonRejection>,
) -> Result<Json<Envelope<EngagementRecorded>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let user_agent = headers
        .get(header::USER_AGENT)
        .and_then(|value| value.to_str().ok())
        .unwrap_or("");
    let data = service::record(state.kernel(), city, &offer_id, user_agent, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
