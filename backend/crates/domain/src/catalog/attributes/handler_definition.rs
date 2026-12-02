use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use axum::http::HeaderMap;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service_definition as service;
use super::types_definition::{
    AdminDefinitionDetail, AdminDefinitionItem, CreateDefinitionInput, DefinitionQuery, UpdateDefinitionInput,
};
use crate::catalog::schema::types_query::LangQuery;
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/admin/attributes", operation_id = "admin_attributes_list", tag = "catalog",
    params(DefinitionQuery),
    responses((status = 200, body = Envelope<Page<AdminDefinitionItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<DefinitionQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminDefinitionItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel().db.pool(), &actor, query, page, locale::accept(&headers)).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/attributes/{attributeId}", operation_id = "admin_attributes_get", tag = "catalog",
    params(("attributeId" = String, Path), LangQuery),
    responses((status = 200, body = Envelope<AdminDefinitionDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(attribute_id): Path<String>,
    query: std::result::Result<Query<LangQuery>, QueryRejection>,
) -> Result<Json<Envelope<AdminDefinitionDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let data = service::detail(state.kernel().db.pool(), &actor, &attribute_id, query.lang.as_deref(), locale::accept(&headers)).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/attributes", operation_id = "admin_attributes_create", tag = "catalog",
    request_body = CreateDefinitionInput,
    responses((status = 200, body = Envelope<AdminDefinitionDetail>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    body: std::result::Result<Json<CreateDefinitionInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminDefinitionDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::create(state.kernel().db.pool(), &actor, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/attributes/{attributeId}", operation_id = "admin_attributes_update", tag = "catalog",
    params(("attributeId" = String, Path)), request_body = UpdateDefinitionInput,
    responses((status = 200, body = Envelope<AdminDefinitionDetail>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(attribute_id): Path<String>,
    body: std::result::Result<Json<UpdateDefinitionInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminDefinitionDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::update(state.kernel().db.pool(), &actor, &attribute_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/attributes/{attributeId}", operation_id = "admin_attributes_retire", tag = "catalog",
    params(("attributeId" = String, Path)),
    responses((status = 200, body = Envelope<AdminDefinitionDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn retire<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(attribute_id): Path<String>,
) -> Result<Json<Envelope<AdminDefinitionDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::retire(state.kernel().db.pool(), &actor, &attribute_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
