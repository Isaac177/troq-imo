use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service::{self, Target};
use super::types::{CatalogImageInput, CatalogImageView};

fn body(input: std::result::Result<Json<CatalogImageInput>, JsonRejection>) -> Result<CatalogImageInput> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    put, path = "/api/admin/categories/{categoryId}/image", operation_id = "admin_category_image_set", tag = "catalog",
    params(("categoryId" = String, Path)), request_body = CatalogImageInput,
    responses((status = 200, body = Envelope<CatalogImageView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_category<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(category_id): Path<String>, input: std::result::Result<Json<CatalogImageInput>, JsonRejection>) -> Result<Json<Envelope<CatalogImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::set(state.kernel(), &actor, Target::Category, &category_id, body(input)?).await?, id)))
}

#[utoipa::path(
    delete, path = "/api/admin/categories/{categoryId}/image", operation_id = "admin_category_image_remove", tag = "catalog",
    params(("categoryId" = String, Path)),
    responses((status = 200, body = Envelope<CatalogImageView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn remove_category<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(category_id): Path<String>) -> Result<Json<Envelope<CatalogImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::remove(state.kernel(), &actor, Target::Category, &category_id).await?, id)))
}

#[utoipa::path(
    put, path = "/api/admin/property-types/{code}/image", operation_id = "admin_property_type_image_set", tag = "catalog",
    params(("code" = String, Path)), request_body = CatalogImageInput,
    responses((status = 200, body = Envelope<CatalogImageView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_property_type<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(code): Path<String>, input: std::result::Result<Json<CatalogImageInput>, JsonRejection>) -> Result<Json<Envelope<CatalogImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::set(state.kernel(), &actor, Target::PropertyType, &code, body(input)?).await?, id)))
}

#[utoipa::path(
    delete, path = "/api/admin/property-types/{code}/image", operation_id = "admin_property_type_image_remove", tag = "catalog",
    params(("code" = String, Path)),
    responses((status = 200, body = Envelope<CatalogImageView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn remove_property_type<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(code): Path<String>) -> Result<Json<Envelope<CatalogImageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::remove(state.kernel(), &actor, Target::PropertyType, &code).await?, id)))
}
