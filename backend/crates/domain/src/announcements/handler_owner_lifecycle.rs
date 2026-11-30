use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::extract;
use super::service_lifecycle;
use super::types::{OfferActionInput, OfferActionView};

type Reply = Result<Json<Envelope<OfferActionView>>>;

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/offers/{offerId}/submit", operation_id = "owner_offers_submit", tag = "announcements",
    params(("ownerId" = String, Path), ("offerId" = String, Path)), request_body = OfferActionInput,
    responses((status = 200, body = Envelope<OfferActionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn submit<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    body: std::result::Result<Json<OfferActionInput>, JsonRejection>,
) -> Reply
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_lifecycle::submit(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(body)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/offers/{offerId}/pause", operation_id = "owner_offers_pause", tag = "announcements",
    params(("ownerId" = String, Path), ("offerId" = String, Path)), request_body = OfferActionInput,
    responses((status = 200, body = Envelope<OfferActionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn pause<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    body: std::result::Result<Json<OfferActionInput>, JsonRejection>,
) -> Reply
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_lifecycle::pause(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(body)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/offers/{offerId}/resume", operation_id = "owner_offers_resume", tag = "announcements",
    params(("ownerId" = String, Path), ("offerId" = String, Path)), request_body = OfferActionInput,
    responses((status = 200, body = Envelope<OfferActionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn resume<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    body: std::result::Result<Json<OfferActionInput>, JsonRejection>,
) -> Reply
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_lifecycle::resume(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(body)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/offers/{offerId}/renew", operation_id = "owner_offers_renew", tag = "announcements",
    params(("ownerId" = String, Path), ("offerId" = String, Path)), request_body = OfferActionInput,
    responses((status = 200, body = Envelope<OfferActionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn renew<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    body: std::result::Result<Json<OfferActionInput>, JsonRejection>,
) -> Reply
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_lifecycle::renew(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(body)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/offers/{offerId}/remove", operation_id = "owner_offers_remove", tag = "announcements",
    params(("ownerId" = String, Path), ("offerId" = String, Path)), request_body = OfferActionInput,
    responses((status = 200, body = Envelope<OfferActionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn remove<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    body: std::result::Result<Json<OfferActionInput>, JsonRejection>,
) -> Reply
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_lifecycle::remove(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(body)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
