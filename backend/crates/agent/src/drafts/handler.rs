use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service;
use super::types::*;
use crate::http::{paging, JsonBody, Params};

#[utoipa::path(
    get, path = "/api/owner/property-drafts", operation_id = "owner_property_drafts_list",
    params(DraftListQuery),
    responses((status = 200, body = Envelope<Page<DraftSummaryView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<DraftListQuery>) -> Result<Json<Envelope<Page<DraftSummaryView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service::list(state.kernel(), &actor, page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/property-drafts", operation_id = "owner_property_draft_create",
    request_body = CreateDraftInput,
    responses((status = 200, body = Envelope<PropertyDraftView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn create<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<CreateDraftInput>) -> Result<Json<Envelope<PropertyDraftView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::create(state.kernel(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/property-drafts/{draftId}", operation_id = "owner_property_draft_get",
    params(("draftId" = String, Path)),
    responses((status = 200, body = Envelope<PropertyDraftView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(draft_id): Path<String>) -> Result<Json<Envelope<PropertyDraftView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::get(state.kernel(), &actor, &draft_id).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/owner/property-drafts/{draftId}", operation_id = "owner_property_draft_save",
    params(("draftId" = String, Path)), request_body = SaveDraftInput,
    responses((status = 200, body = Envelope<PropertyDraftView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn save<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(draft_id): Path<String>, JsonBody(input): JsonBody<SaveDraftInput>) -> Result<Json<Envelope<PropertyDraftView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::save(state.kernel(), &actor, &draft_id, input).await?, request_id)))
}

#[utoipa::path(
    delete, path = "/api/owner/property-drafts/{draftId}", operation_id = "owner_property_draft_discard",
    params(("draftId" = String, Path)),
    responses((status = 200, body = Envelope<DraftRemovedView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn discard<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(draft_id): Path<String>) -> Result<Json<Envelope<DraftRemovedView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    service::discard(state.kernel(), &actor, &draft_id).await?;
    Ok(Json(Envelope::ok(DraftRemovedView { id: draft_id }, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/property-drafts/{draftId}/photos", operation_id = "owner_property_draft_photo_add",
    params(("draftId" = String, Path)), request_body = AddDraftPhotoInput,
    responses((status = 200, body = Envelope<DraftPhotoView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn add_photo<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(draft_id): Path<String>, JsonBody(input): JsonBody<AddDraftPhotoInput>) -> Result<Json<Envelope<DraftPhotoView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::add_photo(state.kernel(), &actor, &draft_id, input).await?, request_id)))
}

#[utoipa::path(
    delete, path = "/api/owner/property-draft-photos/{photoId}", operation_id = "owner_property_draft_photo_remove",
    params(("photoId" = String, Path)),
    responses((status = 200, body = Envelope<DraftRemovedView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn remove_photo<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(photo_id): Path<String>) -> Result<Json<Envelope<DraftRemovedView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    service::remove_photo(state.kernel(), &actor, &photo_id).await?;
    Ok(Json(Envelope::ok(DraftRemovedView { id: photo_id }, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/property-drafts/{draftId}/attach", operation_id = "owner_property_draft_attach",
    params(("draftId" = String, Path)), request_body = AttachDraftInput,
    responses((status = 200, body = Envelope<DraftAttachedView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn attach<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(draft_id): Path<String>, JsonBody(input): JsonBody<AttachDraftInput>) -> Result<Json<Envelope<DraftAttachedView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::attach(state.kernel(), &actor, &draft_id, input).await?, request_id)))
}
