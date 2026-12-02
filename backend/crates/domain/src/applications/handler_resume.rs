use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::resume;
use super::types::{PageQuery, ResumeViewItem, SharingInput, SharingView};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/resumes/{listingId}/sharing", operation_id = "owner_resume_sharing_get", tag = "applications",
    params(("ownerId" = String, Path), ("listingId" = String, Path)),
    responses((status = 200, body = Envelope<SharingView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn sharing_get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, listing_id)): Path<(String, String)>,
) -> Result<Json<Envelope<SharingView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = resume::get_sharing(state.kernel(), &actor, &owner_id, &listing_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/owner/owners/{ownerId}/resumes/{listingId}/sharing", operation_id = "owner_resume_sharing_put", tag = "applications",
    params(("ownerId" = String, Path), ("listingId" = String, Path)), request_body = SharingInput,
    responses((status = 200, body = Envelope<SharingView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn sharing_put<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, listing_id)): Path<(String, String)>,
    input: std::result::Result<Json<SharingInput>, JsonRejection>,
) -> Result<Json<Envelope<SharingView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = resume::put_sharing(state.kernel(), &actor, &owner_id, &listing_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/resumes/{listingId}/views", operation_id = "owner_resume_views", tag = "applications",
    params(("ownerId" = String, Path), ("listingId" = String, Path), PageQuery),
    responses((status = 200, body = Envelope<Page<ResumeViewItem>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn views<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, listing_id)): Path<(String, String)>,
    query: std::result::Result<Query<PageQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<ResumeViewItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = resume::views(state.kernel(), &actor, &owner_id, &listing_id, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
