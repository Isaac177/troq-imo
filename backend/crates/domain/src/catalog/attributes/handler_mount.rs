use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use axum::http::HeaderMap;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service_mount as service;
use super::types_mount::{CreateMountInput, MountQuery, MountView, UpdateMountInput};
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/admin/categories/{categoryId}/attributes", operation_id = "admin_category_attributes_list", tag = "catalog",
    params(("categoryId" = String, Path), MountQuery),
    responses((status = 200, body = Envelope<Page<MountView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(category_id): Path<String>,
    query: std::result::Result<Query<MountQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<MountView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel().db.pool(), &actor, &category_id, query.lang.as_deref(), locale::accept(&headers), page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/categories/{categoryId}/attributes", operation_id = "admin_category_attributes_create", tag = "catalog",
    params(("categoryId" = String, Path)), request_body = CreateMountInput,
    responses((status = 200, body = Envelope<MountView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(category_id): Path<String>,
    body: std::result::Result<Json<CreateMountInput>, JsonRejection>,
) -> Result<Json<Envelope<MountView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::create(state.kernel().db.pool(), &actor, &category_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/category-attributes/{mountId}", operation_id = "admin_category_attributes_update", tag = "catalog",
    params(("mountId" = String, Path)), request_body = UpdateMountInput,
    responses((status = 200, body = Envelope<MountView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(mount_id): Path<String>,
    body: std::result::Result<Json<UpdateMountInput>, JsonRejection>,
) -> Result<Json<Envelope<MountView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::update(state.kernel().db.pool(), &actor, &mount_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/category-attributes/{mountId}", operation_id = "admin_category_attributes_delete", tag = "catalog",
    params(("mountId" = String, Path)),
    responses((status = 200, body = Envelope<MountView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn delete<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(mount_id): Path<String>,
) -> Result<Json<Envelope<MountView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::delete(state.kernel().db.pool(), &actor, &mount_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
