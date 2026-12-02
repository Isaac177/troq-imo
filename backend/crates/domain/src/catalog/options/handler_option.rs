use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use axum::http::HeaderMap;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::types::{
    AdminOptionItem, AdminOptionQuery, CreateOptionInput, ImportOptionsInput, ImportResult, UpdateOptionInput,
};
use super::{service_import, service_option as service};
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/admin/option-sets/{key}/options", operation_id = "admin_options_list", tag = "catalog",
    params(("key" = String, Path), AdminOptionQuery),
    responses((status = 200, body = Envelope<Page<AdminOptionItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(key): Path<String>,
    query: std::result::Result<Query<AdminOptionQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminOptionItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel().db.pool(), &actor, &key, query, page, locale::accept(&headers)).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/option-sets/{key}/options", operation_id = "admin_options_create", tag = "catalog",
    params(("key" = String, Path)), request_body = CreateOptionInput,
    responses((status = 200, body = Envelope<AdminOptionItem>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(key): Path<String>,
    body: std::result::Result<Json<CreateOptionInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminOptionItem>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::create(state.kernel().db.pool(), &actor, &key, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/option-sets/{key}/options/import", operation_id = "admin_options_import", tag = "catalog",
    params(("key" = String, Path)), request_body = ImportOptionsInput,
    responses((status = 200, body = Envelope<ImportResult>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn import<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(key): Path<String>,
    body: std::result::Result<Json<ImportOptionsInput>, JsonRejection>,
) -> Result<Json<Envelope<ImportResult>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service_import::run(state.kernel().db.pool(), &actor, &key, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/options/{optionId}", operation_id = "admin_options_update", tag = "catalog",
    params(("optionId" = String, Path)), request_body = UpdateOptionInput,
    responses((status = 200, body = Envelope<AdminOptionItem>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(option_id): Path<String>,
    body: std::result::Result<Json<UpdateOptionInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminOptionItem>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::update(state.kernel().db.pool(), &actor, &option_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/options/{optionId}", operation_id = "admin_options_retire", tag = "catalog",
    params(("optionId" = String, Path)),
    responses((status = 200, body = Envelope<AdminOptionItem>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn retire<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(option_id): Path<String>,
) -> Result<Json<Envelope<AdminOptionItem>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::retire(state.kernel().db.pool(), &actor, &option_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
