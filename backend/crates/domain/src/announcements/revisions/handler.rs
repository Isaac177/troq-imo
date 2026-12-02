use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::view::{OfferRevisionPhotoView, OfferRevisionSummaryView, OfferRevisionView};
use super::{media_service, service};
use crate::announcements::extract;
use crate::announcements::types::{
    CreateOfferRevisionInput, MediaQuery, OfferActionInput, RemoveRevisionMediaInput,
    ReorderRevisionMediaInput, RevisionMediaFromPropertyInput, RevisionMediaInput,
    UpdateOfferRevisionInput, UpdateRevisionMediaInput,
};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions", operation_id = "owner_offer_revisions_list", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), MediaQuery),
    responses((status = 200, body = Envelope<Page<OfferRevisionSummaryView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    query: std::result::Result<Query<MediaQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<OfferRevisionSummaryView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel(), &actor, &owner_id, &offer_id, page).await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions", operation_id = "owner_offer_revisions_create", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)), request_body = CreateOfferRevisionInput,
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    input: std::result::Result<Json<CreateOfferRevisionInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::create(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}", operation_id = "owner_offer_revisions_get", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path)),
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id)): Path<(String, String, String)>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::detail(state.kernel(), &actor, &owner_id, &offer_id, &revision_id).await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    patch, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}", operation_id = "owner_offer_revisions_update", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path)), request_body = UpdateOfferRevisionInput,
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<UpdateOfferRevisionInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::update(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/cancel", operation_id = "owner_offer_revisions_cancel", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path)), request_body = OfferActionInput,
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn cancel<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<OfferActionInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let body = extract::body(input)?;
    let data = service::cancel(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        body.expected_version,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media", operation_id = "owner_offer_revision_media_add", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path)), request_body = RevisionMediaInput,
    responses((status = 200, body = Envelope<OfferRevisionPhotoView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn add_media<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<RevisionMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionPhotoView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::add(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/from-property", operation_id = "owner_offer_revision_media_attach", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path)), request_body = RevisionMediaFromPropertyInput,
    responses((status = 200, body = Envelope<Vec<OfferRevisionPhotoView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn attach_media<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<RevisionMediaFromPropertyInput>, JsonRejection>,
) -> Result<Json<Envelope<Vec<OfferRevisionPhotoView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::attach_property(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/reorder", operation_id = "owner_offer_revision_media_reorder", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path)), request_body = ReorderRevisionMediaInput,
    responses((status = 200, body = Envelope<Vec<OfferRevisionPhotoView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn reorder_media<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id)): Path<(String, String, String)>,
    input: std::result::Result<Json<ReorderRevisionMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<Vec<OfferRevisionPhotoView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::reorder(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    patch, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/{mediaId}", operation_id = "owner_offer_revision_media_update", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path), ("mediaId" = String, Path)), request_body = UpdateRevisionMediaInput,
    responses((status = 200, body = Envelope<OfferRevisionPhotoView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update_media<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id, media_id)): Path<(String, String, String, String)>,
    input: std::result::Result<Json<UpdateRevisionMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionPhotoView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = media_service::update(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        &media_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, rid)))
}

#[utoipa::path(
    delete, path = "/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/{mediaId}", operation_id = "owner_offer_revision_media_remove", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path), ("revisionId" = String, Path), ("mediaId" = String, Path)), request_body = RemoveRevisionMediaInput,
    responses((status = 200, body = Envelope<OfferRevisionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn remove_media<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(rid): RequestId,
    Path((owner_id, offer_id, revision_id, media_id)): Path<(String, String, String, String)>,
    input: std::result::Result<Json<RemoveRevisionMediaInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferRevisionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    media_service::remove(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        &revision_id,
        &media_id,
        extract::body(input)?,
    )
    .await?;
    let data = service::detail(state.kernel(), &actor, &owner_id, &offer_id, &revision_id).await?;
    Ok(Json(Envelope::ok(data, rid)))
}
