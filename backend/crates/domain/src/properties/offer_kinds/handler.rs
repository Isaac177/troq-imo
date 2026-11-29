use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service;
use super::types::{OfferKindInput, OfferKindListQuery, OfferKindPageQuery, OfferKindView};
use crate::properties::http::{paging, JsonBody, Params};

#[utoipa::path(
    get, path = "/api/public/offer-kinds", operation_id = "public_offer_kinds",
    params(OfferKindPageQuery),
    responses((status = 200, body = Envelope<Page<OfferKindView>>), (status = 400, body = ErrorBody))
)]
pub async fn public_list<S>(
    State(state): State<S>, RequestCity(city): RequestCity, RequestId(request_id): RequestId,
    Params(query): Params<OfferKindPageQuery>,
) -> Result<Json<Envelope<Page<OfferKindView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let codes: Vec<String> = state
        .kernel()
        .config
        .product
        .codes()
        .into_iter()
        .map(str::to_string)
        .collect();
    let page = paging(query.page, query.page_size)?;
    let result = service::catalog(state.kernel().db.pool(), city, &codes, page).await?;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/offer-kinds", operation_id = "admin_offer_kinds_list",
    params(OfferKindListQuery),
    responses((status = 200, body = Envelope<Page<OfferKindView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn admin_list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Params(query): Params<OfferKindListQuery>,
) -> Result<Json<Envelope<Page<OfferKindView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service::list(state.kernel().db.pool(), &actor, &query, page).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/offer-kinds", operation_id = "admin_offer_kinds_create",
    request_body = OfferKindInput,
    responses((status = 200, body = Envelope<OfferKindView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_create<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    JsonBody(input): JsonBody<OfferKindInput>,
) -> Result<Json<Envelope<OfferKindView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::create(state.kernel().db.pool(), &actor, input).await?, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/offer-kinds/{code}", operation_id = "admin_offer_kinds_update",
    params(("code" = String, Path)), request_body = OfferKindInput,
    responses((status = 200, body = Envelope<OfferKindView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn admin_update<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Path(code): Path<String>, JsonBody(input): JsonBody<OfferKindInput>,
) -> Result<Json<Envelope<OfferKindView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::update(state.kernel().db.pool(), &actor, &code, input).await?, request_id)))
}
