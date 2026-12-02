use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::{images, service};
use super::types::{
    DocumentTypeView, PropertyTypeInput, PropertyTypeListQuery, PropertyTypePageQuery,
    PropertyTypePublicView, PropertyTypeView,
};
use crate::properties::http::{paging, JsonBody, Params};

#[utoipa::path(
    get, path = "/api/public/property-types", operation_id = "public_property_types",
    params(PropertyTypePageQuery),
    responses((status = 200, body = Envelope<Page<PropertyTypePublicView>>), (status = 400, body = ErrorBody))
)]
pub async fn public_list<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Params(query): Params<PropertyTypePageQuery>,
) -> Result<Json<Envelope<Page<PropertyTypePublicView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let page = paging(query.page, query.page_size)?;
    let mut result = service::catalog(state.kernel().db.pool(), page).await?;
    images::attach_public(state.kernel(), &mut result.items).await;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/property-types", operation_id = "admin_property_types_list",
    params(PropertyTypeListQuery),
    responses((status = 200, body = Envelope<Page<PropertyTypeView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn admin_list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Params(query): Params<PropertyTypeListQuery>,
) -> Result<Json<Envelope<Page<PropertyTypeView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let page = paging(query.page, query.page_size)?;
    let mut result = service::list(state.kernel().db.pool(), &actor, &query, page).await?;
    images::attach_admin(state.kernel(), &mut result.items).await;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/property-types", operation_id = "admin_property_types_create",
    request_body = PropertyTypeInput,
    responses((status = 200, body = Envelope<PropertyTypeView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    JsonBody(input): JsonBody<PropertyTypeInput>,
) -> Result<Json<Envelope<PropertyTypeView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let mut view = service::create(state.kernel().db.pool(), &actor, input).await?;
    images::attach_admin(state.kernel(), std::slice::from_mut(&mut view)).await;
    Ok(Json(Envelope::ok(view, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/property-types/{code}", operation_id = "admin_property_types_update",
    params(("code" = String, Path)), request_body = PropertyTypeInput,
    responses((status = 200, body = Envelope<PropertyTypeView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(code): Path<String>,
    JsonBody(input): JsonBody<PropertyTypeInput>,
) -> Result<Json<Envelope<PropertyTypeView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let mut view = service::update(state.kernel().db.pool(), &actor, &code, input).await?;
    images::attach_admin(state.kernel(), std::slice::from_mut(&mut view)).await;
    Ok(Json(Envelope::ok(view, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/property-document-types", operation_id = "public_property_document_types",
    responses((status = 200, body = Envelope<Vec<DocumentTypeView>>))
)]
pub async fn public_document_types<S>(
    State(state): State<S>,
    RequestId(rid): RequestId,
) -> Result<Json<Envelope<Vec<DocumentTypeView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Ok(Json(Envelope::ok(
        super::service::document_types(state.kernel().db.pool()).await?,
        rid,
    )))
}
