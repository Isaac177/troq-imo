use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::admin_view::OfferReportCreated;
use super::extract;
use super::owner_view::{
    OfferMessageView, OfferThreadMessages, OfferThreadView, OfferWhatsappView,
};
use super::thread_service;
use super::types::{CreateOfferReportInput, MessageQuery, SendOfferMessageInput};

#[utoipa::path(
    post, path = "/api/guest/listings/{listingId}/threads", operation_id = "guest_offer_thread_start", tag = "announcements",
    params(("listingId" = String, Path)),
    responses((status = 200, body = Envelope<OfferThreadView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn start<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
) -> Result<Json<Envelope<OfferThreadView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = thread_service::guest_start(state.kernel(), &actor, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/guest/listings/{listingId}/thread", operation_id = "guest_offer_thread_get", tag = "announcements",
    params(("listingId" = String, Path), MessageQuery),
    responses((status = 200, body = Envelope<OfferThreadMessages>), (status = 404, body = ErrorBody))
)]
pub async fn thread<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
    query: std::result::Result<Query<MessageQuery>, QueryRejection>,
) -> Result<Json<Envelope<OfferThreadMessages>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let (thread, messages) =
        thread_service::guest_thread(state.kernel(), &actor, &offer_id, page).await?;
    Ok(Json(Envelope::ok(
        OfferThreadMessages { thread, messages },
        request_id,
    )))
}

#[utoipa::path(
    post, path = "/api/guest/listings/{listingId}/thread/messages", operation_id = "guest_offer_thread_send", tag = "announcements",
    params(("listingId" = String, Path)), request_body = SendOfferMessageInput,
    responses((status = 200, body = Envelope<OfferMessageView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn send<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
    input: std::result::Result<Json<SendOfferMessageInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferMessageView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = thread_service::guest_send(state.kernel(), &actor, &offer_id, extract::body(input)?)
        .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/listings/{listingId}/contact", operation_id = "guest_offer_contact_reveal", tag = "announcements",
    params(("listingId" = String, Path)),
    responses((status = 200, body = Envelope<OfferWhatsappView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn reveal<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
) -> Result<Json<Envelope<OfferWhatsappView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = thread_service::reveal(state.kernel(), &actor, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/listings/{listingId}/reports", operation_id = "guest_offer_report_create", tag = "announcements",
    params(("listingId" = String, Path)), request_body = CreateOfferReportInput,
    responses((status = 200, body = Envelope<OfferReportCreated>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn report<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
    input: std::result::Result<Json<CreateOfferReportInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferReportCreated>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data =
        thread_service::create_report(state.kernel(), &actor, &offer_id, extract::body(input)?)
            .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
