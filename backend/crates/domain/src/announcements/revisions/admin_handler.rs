use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::{decision, view::OfferRevisionView};
use crate::announcements::extract;
use crate::announcements::types::OfferRevisionDecisionInput;

#[utoipa::path(
    get, path = "/api/admin/listings/{listingId}/revisions/{revisionId}", operation_id = "admin_offer_revision_get", tag = "announcements",
    params(("listingId" = String, Path), ("revisionId" = String, Path)),
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn admin_get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((offer_id, revision_id)): Path<(String, String)>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data =
        super::decision::admin_detail(state.kernel(), &actor, &offer_id, &revision_id).await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    post, path = "/api/admin/listings/{listingId}/revisions/{revisionId}/decide", operation_id = "admin_offer_revision_decide", tag = "announcements",
    params(("listingId" = String, Path), ("revisionId" = String, Path)), request_body = OfferRevisionDecisionInput,
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_decide<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((offer_id, revision_id)): Path<(String, String)>,
    input: std::result::Result<Json<OfferRevisionDecisionInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = decision::decide(
        state.kernel(),
        &actor,
        &offer_id,
        &revision_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}
