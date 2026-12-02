use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::types::{AdminDocumentTypeView, DocumentTypeInput, DocumentTypeListQuery};
use super::writes;
use crate::properties::http::{paging, JsonBody, Params};

#[utoipa::path(
    get, path = "/api/admin/property-document-types", operation_id = "admin_property_document_types_list",
    params(DocumentTypeListQuery),
    responses((status = 200, body = Envelope<Page<AdminDocumentTypeView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn admin_list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<DocumentTypeListQuery>) -> Result<Json<Envelope<Page<AdminDocumentTypeView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(writes::list(state.kernel().db.pool(), &actor, &query, page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/property-document-types", operation_id = "admin_property_document_types_create",
    request_body = DocumentTypeInput,
    responses((status = 200, body = Envelope<AdminDocumentTypeView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_create<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, JsonBody(input): JsonBody<DocumentTypeInput>) -> Result<Json<Envelope<AdminDocumentTypeView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(writes::create(state.kernel().db.pool(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/property-document-types/{code}", operation_id = "admin_property_document_types_update",
    params(("code" = String, Path)), request_body = DocumentTypeInput,
    responses((status = 200, body = Envelope<AdminDocumentTypeView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_update<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(code): Path<String>, JsonBody(input): JsonBody<DocumentTypeInput>) -> Result<Json<Envelope<AdminDocumentTypeView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(writes::update(state.kernel().db.pool(), &actor, &code, input).await?, request_id)))
}
