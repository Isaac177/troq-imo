use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::types::{AdminRegionQuery, AdminRegionView, CreateRegionInput, UpdateRegionInput};
use super::{extract, service_regions};

#[utoipa::path(
    get, path = "/api/admin/regions", operation_id = "admin_regions_list", tag = "locations",
    params(AdminRegionQuery),
    responses((status = 200, body = Envelope<Page<AdminRegionView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<AdminRegionQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminRegionView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_regions::list(state.kernel().db.pool(), &actor, &query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/regions/{regionId}", operation_id = "admin_regions_get", tag = "locations",
    params(("regionId" = String, Path)),
    responses((status = 200, body = Envelope<AdminRegionView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(region_id): Path<String>,
) -> Result<Json<Envelope<AdminRegionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_regions::get(state.kernel().db.pool(), &actor, &region_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/regions", operation_id = "admin_regions_create", tag = "locations",
    request_body = CreateRegionInput,
    responses((status = 200, body = Envelope<AdminRegionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Json<CreateRegionInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminRegionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_regions::create(state.kernel(), &actor, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/regions/{regionId}", operation_id = "admin_regions_update", tag = "locations",
    params(("regionId" = String, Path)), request_body = UpdateRegionInput,
    responses((status = 200, body = Envelope<AdminRegionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(region_id): Path<String>,
    input: std::result::Result<Json<UpdateRegionInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminRegionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_regions::update(state.kernel(), &actor, &region_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
