use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::service_apply;
use super::service_guest;
use super::types::{
    ApplicationActionView, ApplyInput, GuestApplicationDetail, GuestApplicationItem, GuestApplicationQuery,
};

#[utoipa::path(
    post, path = "/api/guest/listings/{listingId}/applications", operation_id = "guest_application_apply", tag = "applications",
    params(("listingId" = String, Path)), request_body = ApplyInput,
    responses((status = 200, body = Envelope<ApplicationActionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody), (status = 429, body = ErrorBody))
)]
pub async fn apply<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(listing_id): Path<String>,
    input: std::result::Result<Json<ApplyInput>, JsonRejection>,
) -> Result<Json<Envelope<ApplicationActionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_apply::apply(state.kernel(), &actor, &listing_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/guest/applications", operation_id = "guest_application_list", tag = "applications",
    params(GuestApplicationQuery),
    responses((status = 200, body = Envelope<Page<GuestApplicationItem>>), (status = 400, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<GuestApplicationQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<GuestApplicationItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_guest::list(state.kernel(), &actor, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/guest/applications/{applicationId}", operation_id = "guest_application_get", tag = "applications",
    params(("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<GuestApplicationDetail>), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(application_id): Path<String>,
) -> Result<Json<Envelope<GuestApplicationDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_guest::detail(state.kernel(), &actor, &application_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/applications/{applicationId}/withdraw", operation_id = "guest_application_withdraw", tag = "applications",
    params(("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<ApplicationActionView>), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn withdraw<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(application_id): Path<String>,
) -> Result<Json<Envelope<ApplicationActionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_apply::withdraw(state.kernel(), &actor, &application_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
