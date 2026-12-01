mod handler;
mod messages;
mod service;
mod types;

use axum::extract::DefaultBodyLimit;
use axum::routing::put;
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use service::{owner_logo_url, url, user_avatar_url};

const BODY_LIMIT: usize = 3 * 1024 * 1024;

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/profile/avatar", put(handler::set_avatar::<S>).delete(handler::remove_avatar::<S>))
        .layer(DefaultBodyLimit::max(BODY_LIMIT))
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/owners/:owner_id/logo", put(handler::set_logo::<S>).delete(handler::remove_logo::<S>))
        .layer(DefaultBodyLimit::max(BODY_LIMIT))
}

#[derive(OpenApi)]
#[openapi(
    paths(handler::set_avatar, handler::remove_avatar, handler::set_logo, handler::remove_logo),
    components(schemas(types::SetImageInput, types::ImageView))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
