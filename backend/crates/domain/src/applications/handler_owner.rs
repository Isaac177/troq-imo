use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::extract;
use super::service_owner;
use super::service_status;
use super::types::{
    ApplicationActionView, CvLink, MessageInput, OwnerApplicationDetail, OwnerApplicationList, OwnerApplicationQuery, StatusInput,
};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/applications", operation_id = "owner_application_list", tag = "applications",
    params(("ownerId" = String, Path), OwnerApplicationQuery),
    responses((status = 200, body = Envelope<OwnerApplicationList>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    query: std::result::Result<Query<OwnerApplicationQuery>, QueryRejection>,
) -> Result<Json<Envelope<OwnerApplicationList>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_owner::list(state.kernel(), &actor, &owner_id, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/applications/{applicationId}", operation_id = "owner_application_get", tag = "applications",
    params(("ownerId" = String, Path), ("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<OwnerApplicationDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, application_id)): Path<(String, String)>,
) -> Result<Json<Envelope<OwnerApplicationDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_owner::detail(state.kernel(), &actor, &owner_id, &application_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/applications/{applicationId}/status", operation_id = "owner_application_status", tag = "applications",
    params(("ownerId" = String, Path), ("applicationId" = String, Path)), request_body = StatusInput,
    responses((status = 200, body = Envelope<ApplicationActionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn status<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, application_id)): Path<(String, String)>,
    input: std::result::Result<Json<StatusInput>, JsonRejection>,
) -> Result<Json<Envelope<ApplicationActionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_status::change(state.kernel(), &actor, &owner_id, &application_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/applications/{applicationId}/message", operation_id = "owner_application_message", tag = "applications",
    params(("ownerId" = String, Path), ("applicationId" = String, Path)), request_body = MessageInput,
    responses((status = 200, body = Envelope<ApplicationActionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn message<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, application_id)): Path<(String, String)>,
    input: std::result::Result<Json<MessageInput>, JsonRejection>,
) -> Result<Json<Envelope<ApplicationActionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_status::message(state.kernel(), &actor, &owner_id, &application_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/applications/{applicationId}/cv", operation_id = "owner_application_cv", tag = "applications",
    params(("ownerId" = String, Path), ("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<CvLink>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn cv<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, application_id)): Path<(String, String)>,
) -> Result<Json<Envelope<CvLink>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_owner::cv_link(state.kernel(), &actor, &owner_id, &application_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
