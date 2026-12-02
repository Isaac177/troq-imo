use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::owner_view::{
    OfferContactCountView, OfferMessageView, OfferThreadMessages, OfferThreadView,
};
use super::thread_service;
use super::types::{MessageQuery, SendOfferMessageInput, ThreadQuery};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/threads", operation_id = "owner_offer_threads_list", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ThreadQuery),
    responses((status = 200, body = Envelope<Page<OfferThreadView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    query: std::result::Result<Query<ThreadQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<OfferThreadView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data =
        thread_service::owner_threads(state.kernel(), &actor, &owner_id, &offer_id, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/threads/{threadId}", operation_id = "owner_offer_thread_get", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("threadId" = String, Path), MessageQuery),
    responses((status = 200, body = Envelope<OfferThreadMessages>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn messages<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id, thread_id)): Path<(String, String, String)>,
    query: std::result::Result<Query<MessageQuery>, QueryRejection>,
) -> Result<Json<Envelope<OfferThreadMessages>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let (thread, messages) = thread_service::owner_thread_messages(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &thread_id,
        page,
    )
    .await?;
    Ok(Json(Envelope::ok(
        OfferThreadMessages { thread, messages },
        request_id,
    )))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/threads/{threadId}/messages", operation_id = "owner_offer_thread_send", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("threadId" = String, Path)), request_body = SendOfferMessageInput,
    responses((status = 200, body = Envelope<OfferMessageView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn send<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id, thread_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<SendOfferMessageInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferMessageView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = thread_service::owner_send(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &thread_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/contact-count", operation_id = "owner_offer_contact_count", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)),
    responses((status = 200, body = Envelope<OfferContactCountView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn contact_count<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
) -> Result<Json<Envelope<OfferContactCountView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = thread_service::contact_count(state.kernel(), &actor, &owner_id, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
