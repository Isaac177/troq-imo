use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::{Page, PageRequest};

use super::service;
use super::types::{DeviceListQuery, DeviceOfferRef, DeviceView, FavoriteState, PreferencesInput, RegisterDeviceInput, ViewRecorded};

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn paging(query: std::result::Result<Query<DeviceListQuery>, QueryRejection>) -> Result<PageRequest> {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    let default = PageRequest::default();
    PageRequest { page: query.page.unwrap_or(default.page), page_size: query.page_size.unwrap_or(default.page_size) }.validated()
}

#[utoipa::path(
    post, path = "/api/public/devices", operation_id = "public_device_register", tag = "devices",
    request_body = RegisterDeviceInput,
    responses((status = 200, body = Envelope<DeviceView>), (status = 400, body = ErrorBody))
)]
pub async fn register<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    input: std::result::Result<Json<RegisterDeviceInput>, JsonRejection>,
) -> Result<Json<Envelope<DeviceView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::register(state.kernel(), city, body(input)?).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/public/devices/{deviceId}/preferences", operation_id = "public_device_preferences", tag = "devices",
    params(("deviceId" = String, Path)),
    request_body = PreferencesInput,
    responses((status = 200, body = Envelope<DeviceView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn preferences<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Path(device_id): Path<String>,
    input: std::result::Result<Json<PreferencesInput>, JsonRejection>,
) -> Result<Json<Envelope<DeviceView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::set_preferences(state.kernel(), &device_id, body(input)?).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/public/devices/{deviceId}/favorites/{offerId}", operation_id = "public_device_favorite_add", tag = "devices",
    params(("deviceId" = String, Path), ("offerId" = String, Path)),
    responses((status = 200, body = Envelope<FavoriteState>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn favorite_add<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Path((device_id, offer_id)): Path<(String, String)>,
) -> Result<Json<Envelope<FavoriteState>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::add_favorite(state.kernel(), &device_id, &offer_id).await?, request_id)))
}

#[utoipa::path(
    delete, path = "/api/public/devices/{deviceId}/favorites/{offerId}", operation_id = "public_device_favorite_remove", tag = "devices",
    params(("deviceId" = String, Path), ("offerId" = String, Path)),
    responses((status = 200, body = Envelope<FavoriteState>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn favorite_remove<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Path((device_id, offer_id)): Path<(String, String)>,
) -> Result<Json<Envelope<FavoriteState>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::remove_favorite(state.kernel(), &device_id, &offer_id).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/devices/{deviceId}/favorites", operation_id = "public_device_favorites", tag = "devices",
    params(("deviceId" = String, Path), DeviceListQuery),
    responses((status = 200, body = Envelope<Page<DeviceOfferRef>>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn favorites<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Path(device_id): Path<String>,
    query: std::result::Result<Query<DeviceListQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<DeviceOfferRef>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::favorites(state.kernel(), &device_id, paging(query)?).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/public/devices/{deviceId}/views/{offerId}", operation_id = "public_device_view_record", tag = "devices",
    params(("deviceId" = String, Path), ("offerId" = String, Path)),
    responses((status = 200, body = Envelope<ViewRecorded>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn view_record<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Path((device_id, offer_id)): Path<(String, String)>,
) -> Result<Json<Envelope<ViewRecorded>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::record_view(state.kernel(), &device_id, &offer_id).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/public/devices/{deviceId}/watched", operation_id = "public_device_watched", tag = "devices",
    params(("deviceId" = String, Path), DeviceListQuery),
    responses((status = 200, body = Envelope<Page<DeviceOfferRef>>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn watched<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    Path(device_id): Path<String>,
    query: std::result::Result<Query<DeviceListQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<DeviceOfferRef>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::watched(state.kernel(), &device_id, paging(query)?).await?, request_id)))
}
