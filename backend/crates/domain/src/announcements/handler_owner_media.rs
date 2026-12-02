use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::media_attach;
use super::media_service;
use super::media_view::{OfferMediaRemoved, OfferMediaView};
use super::types::{
    AddOfferMediaInput, AttachPropertyMediaInput, MediaQuery, RemoveOfferMediaInput,
    ReorderOfferMediaInput, UpdateOfferMediaInput,
};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/media", operation_id = "owner_offer_media_list", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), MediaQuery),
    responses((status = 200, body = Envelope<Page<OfferMediaView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    query: std::result::Result<Query<MediaQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<OfferMediaView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = media_service::list(state.kernel(), &actor, &owner_id, &offer_id, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/media", operation_id = "owner_offer_media_add", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)), request_body = AddOfferMediaInput,
    responses((status = 200, body = Envelope<OfferMediaView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn add<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    input: std::result::Result<Json<AddOfferMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferMediaView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::add(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/owner/owners/{ownerId}/listings/{listingId}/media/{mediaId}", operation_id = "owner_offer_media_update", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("mediaId" = String, Path)), request_body = UpdateOfferMediaInput,
    responses((status = 200, body = Envelope<OfferMediaView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id, media_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<UpdateOfferMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferMediaView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::update(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &media_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/owner/owners/{ownerId}/listings/{listingId}/media/{mediaId}", operation_id = "owner_offer_media_remove", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("mediaId" = String, Path)), request_body = RemoveOfferMediaInput,
    responses((status = 200, body = Envelope<OfferMediaRemoved>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn remove<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id, media_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<RemoveOfferMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferMediaRemoved>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::remove(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &media_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/media/from-property", operation_id = "owner_offer_media_attach", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)), request_body = AttachPropertyMediaInput,
    responses((status = 200, body = Envelope<Vec<OfferMediaView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn attach<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    input: std::result::Result<Json<AttachPropertyMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<Vec<OfferMediaView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_attach::attach_property_media(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/media/reorder", operation_id = "owner_offer_media_reorder", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)), request_body = ReorderOfferMediaInput,
    responses((status = 200, body = Envelope<Vec<OfferMediaView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn reorder<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    input: std::result::Result<Json<ReorderOfferMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<Vec<OfferMediaView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::reorder(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
