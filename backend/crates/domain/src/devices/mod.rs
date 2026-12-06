mod handler_guest;
mod handler_public;
mod messages;
mod queries;
mod service;
mod types;
mod validators;

use axum::routing::{get, post, put};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn checked_device_id(value: &str) -> kernel::error::Result<&str> {
    validators::checked_id(value)
}

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/devices", post(handler_public::register::<S>))
        .route("/devices/:device_id/preferences", put(handler_public::preferences::<S>))
        .route("/devices/:device_id/favorites", get(handler_public::favorites::<S>))
        .route(
            "/devices/:device_id/favorites/:offer_id",
            put(handler_public::favorite_add::<S>).delete(handler_public::favorite_remove::<S>),
        )
        .route("/devices/:device_id/views/:offer_id", post(handler_public::view_record::<S>))
        .route("/devices/:device_id/watched", get(handler_public::watched::<S>))
}

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/devices/:device_id/link", post(handler_guest::link::<S>))
        .route("/devices/:device_id/unlink", post(handler_guest::unlink::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        handler_public::register,
        handler_public::preferences,
        handler_public::favorite_add,
        handler_public::favorite_remove,
        handler_public::favorites,
        handler_public::view_record,
        handler_public::watched,
        handler_guest::link,
        handler_guest::unlink
    ),
    components(schemas(
        types::RegisterDeviceInput,
        types::PreferencesInput,
        types::DeviceView,
        types::FavoriteState,
        types::ViewRecorded,
        types::LinkState,
        types::DeviceOfferRef
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
