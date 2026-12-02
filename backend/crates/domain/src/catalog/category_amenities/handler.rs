use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service;
use super::types::{CategoryAmenitiesView, SetCategoryAmenitiesInput};
use crate::catalog::extract;

#[utoipa::path(
    get, path = "/api/admin/categories/{categoryId}/amenities", operation_id = "admin_category_amenities_get", tag = "catalog",
    params(("categoryId" = String, Path)),
    responses((status = 200, body = Envelope<CategoryAmenitiesView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(category_id): Path<String>) -> Result<Json<Envelope<CategoryAmenitiesView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::get(state.kernel().db.pool(), &actor, &category_id).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/categories/{categoryId}/amenities", operation_id = "admin_category_amenities_set", tag = "catalog",
    params(("categoryId" = String, Path)), request_body = SetCategoryAmenitiesInput,
    responses((status = 200, body = Envelope<CategoryAmenitiesView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(category_id): Path<String>, body: std::result::Result<Json<SetCategoryAmenitiesInput>, JsonRejection>) -> Result<Json<Envelope<CategoryAmenitiesView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::body(body)?;
    Ok(Json(Envelope::ok(service::set(state.kernel().db.pool(), &actor, &category_id, input).await?, request_id)))
}
