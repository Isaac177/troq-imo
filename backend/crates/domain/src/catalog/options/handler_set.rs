use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service_set as service;
use super::types::{AdminOptionSetItem, CreateOptionSetInput, OptionSetQuery, UpdateOptionSetInput};
use crate::catalog::extract;

#[utoipa::path(
    get, path = "/api/admin/option-sets", operation_id = "admin_option_sets_list", tag = "catalog",
    params(OptionSetQuery),
    responses((status = 200, body = Envelope<Page<AdminOptionSetItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<OptionSetQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminOptionSetItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel().db.pool(), &actor, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/option-sets", operation_id = "admin_option_sets_create", tag = "catalog",
    request_body = CreateOptionSetInput,
    responses((status = 200, body = Envelope<AdminOptionSetItem>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    body: std::result::Result<Json<CreateOptionSetInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminOptionSetItem>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::create(state.kernel().db.pool(), &actor, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/option-sets/{key}", operation_id = "admin_option_sets_update", tag = "catalog",
    params(("key" = String, Path)), request_body = UpdateOptionSetInput,
    responses((status = 200, body = Envelope<AdminOptionSetItem>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(key): Path<String>,
    body: std::result::Result<Json<UpdateOptionSetInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminOptionSetItem>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::update(state.kernel().db.pool(), &actor, &key, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/option-sets/{key}", operation_id = "admin_option_sets_retire", tag = "catalog",
    params(("key" = String, Path)),
    responses((status = 200, body = Envelope<AdminOptionSetItem>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn retire<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(key): Path<String>,
) -> Result<Json<Envelope<AdminOptionSetItem>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::retire(state.kernel().db.pool(), &actor, &key).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
