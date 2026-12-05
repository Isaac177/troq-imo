mod extract;
mod handler;
pub mod messages;
mod queries;
mod service;
pub mod types;

use axum::routing::get;
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/text-pages/:slug", get(handler::public::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/text-pages", get(handler::list::<S>))
        .route("/text-pages/:slug", get(handler::get::<S>).put(handler::update::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(handler::public, handler::list, handler::get, handler::update),
    components(schemas(types::TextPageInput, types::TextPageView))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
