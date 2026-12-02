use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use axum::http::HeaderMap;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::paging::Page;
use kernel::kernel::KernelState;

use super::types::{
    AdminCategoryDetail, AdminCategoryItem, AdminCategoryQuery, CreateCategoryInput, ReorderCategoriesInput,
    SetCategoryCitiesInput, UpdateCategoryInput,
};
use super::{images, service_read, service_write};
use crate::catalog::schema::types_query::LangQuery;
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/admin/categories", operation_id = "admin_categories_list", tag = "catalog",
    params(AdminCategoryQuery),
    responses((status = 200, body = Envelope<Page<AdminCategoryItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<AdminCategoryQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminCategoryItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let mut data = service_read::list(state.kernel().db.pool(), &actor, query, locale::accept(&headers)).await?;
    images::attach_items(state.kernel(), &mut data.items).await;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/categories/{categoryId}", operation_id = "admin_categories_get", tag = "catalog",
    params(("categoryId" = String, Path), LangQuery),
    responses((status = 200, body = Envelope<AdminCategoryDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(category_id): Path<String>,
    query: std::result::Result<Query<LangQuery>, QueryRejection>,
) -> Result<Json<Envelope<AdminCategoryDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let mut data = service_read::detail(state.kernel().db.pool(), &actor, &category_id, query.lang.as_deref(), locale::accept(&headers)).await?;
    images::attach_detail(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/categories", operation_id = "admin_categories_create", tag = "catalog",
    request_body = CreateCategoryInput,
    responses((status = 200, body = Envelope<AdminCategoryDetail>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    body: std::result::Result<Json<CreateCategoryInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminCategoryDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let mut data = service_write::create(state.kernel().db.pool(), &actor, input).await?;
    images::attach_detail(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/categories/{categoryId}", operation_id = "admin_categories_update", tag = "catalog",
    params(("categoryId" = String, Path)), request_body = UpdateCategoryInput,
    responses((status = 200, body = Envelope<AdminCategoryDetail>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(category_id): Path<String>,
    body: std::result::Result<Json<UpdateCategoryInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminCategoryDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let mut data = service_write::update(state.kernel().db.pool(), &actor, &category_id, input).await?;
    images::attach_detail(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/categories/reorder", operation_id = "admin_categories_reorder", tag = "catalog",
    request_body = ReorderCategoriesInput,
    responses((status = 200, body = Envelope<Vec<AdminCategoryItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn reorder<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    body: std::result::Result<Json<ReorderCategoriesInput>, JsonRejection>,
) -> Result<Json<Envelope<Vec<AdminCategoryItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let mut data = service_write::reorder(state.kernel().db.pool(), &actor, input).await?;
    images::attach_items(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/categories/{categoryId}/cities", operation_id = "admin_categories_cities", tag = "catalog",
    params(("categoryId" = String, Path)), request_body = SetCategoryCitiesInput,
    responses((status = 200, body = Envelope<AdminCategoryDetail>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_cities<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(category_id): Path<String>,
    body: std::result::Result<Json<SetCategoryCitiesInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminCategoryDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let mut data = service_write::set_cities(state.kernel().db.pool(), &actor, &category_id, input).await?;
    images::attach_detail(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/categories/{categoryId}", operation_id = "admin_categories_retire", tag = "catalog",
    params(("categoryId" = String, Path)),
    responses((status = 200, body = Envelope<AdminCategoryDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn retire<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(category_id): Path<String>,
) -> Result<Json<Envelope<AdminCategoryDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let mut data = service_write::retire(state.kernel().db.pool(), &actor, &category_id).await?;
    images::attach_detail(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}
