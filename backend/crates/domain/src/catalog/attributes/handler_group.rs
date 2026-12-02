use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use axum::http::HeaderMap;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service_group as service;
use super::types_group::{AdminGroupView, CreateGroupInput, GroupQuery, UpdateGroupInput};
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/admin/attribute-groups", operation_id = "admin_attribute_groups_list", tag = "catalog",
    params(GroupQuery),
    responses((status = 200, body = Envelope<Page<AdminGroupView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<GroupQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminGroupView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel().db.pool(), &actor, query, page, locale::accept(&headers)).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/attribute-groups", operation_id = "admin_attribute_groups_create", tag = "catalog",
    request_body = CreateGroupInput,
    responses((status = 200, body = Envelope<AdminGroupView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    body: std::result::Result<Json<CreateGroupInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminGroupView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::create(state.kernel().db.pool(), &actor, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/attribute-groups/{groupId}", operation_id = "admin_attribute_groups_update", tag = "catalog",
    params(("groupId" = String, Path)), request_body = UpdateGroupInput,
    responses((status = 200, body = Envelope<AdminGroupView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(group_id): Path<String>,
    body: std::result::Result<Json<UpdateGroupInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminGroupView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::update(state.kernel().db.pool(), &actor, &group_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/attribute-groups/{groupId}", operation_id = "admin_attribute_groups_retire", tag = "catalog",
    params(("groupId" = String, Path)),
    responses((status = 200, body = Envelope<AdminGroupView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn retire<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(group_id): Path<String>,
) -> Result<Json<Envelope<AdminGroupView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::retire(state.kernel().db.pool(), &actor, &group_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
