use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::types::{AdminCityQuery, AdminCityView, CreateCityInput, UpdateCityInput};
use super::{extract, service_cities};

#[utoipa::path(
    get, path = "/api/admin/cities", operation_id = "admin_cities_list", tag = "locations",
    params(AdminCityQuery),
    responses((status = 200, body = Envelope<Page<AdminCityView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<AdminCityQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminCityView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_cities::list(state.kernel().db.pool(), &actor, &query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/cities/{code}", operation_id = "admin_cities_get", tag = "locations",
    params(("code" = String, Path)),
    responses((status = 200, body = Envelope<AdminCityView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(code): Path<String>,
) -> Result<Json<Envelope<AdminCityView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_cities::get(state.kernel().db.pool(), &actor, &code).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/cities", operation_id = "admin_cities_create", tag = "locations",
    request_body = CreateCityInput,
    responses((status = 200, body = Envelope<AdminCityView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Json<CreateCityInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminCityView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_cities::create(state.kernel(), &actor, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/cities/{code}", operation_id = "admin_cities_update", tag = "locations",
    params(("code" = String, Path)), request_body = UpdateCityInput,
    responses((status = 200, body = Envelope<AdminCityView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(code): Path<String>,
    input: std::result::Result<Json<UpdateCityInput>, JsonRejection>,
) -> Result<Json<Envelope<AdminCityView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_cities::update(state.kernel(), &actor, &code, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
