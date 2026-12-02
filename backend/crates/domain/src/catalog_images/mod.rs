mod handler;
mod messages;
mod service;
mod types;

use axum::extract::DefaultBodyLimit;
use axum::routing::put;
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use service::{signed_url, urls, Target};

const BODY_LIMIT: usize = 8 * 1024 * 1024;

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/categories/:category_id/image", put(handler::set_category::<S>).delete(handler::remove_category::<S>))
        .route("/property-types/:code/image", put(handler::set_property_type::<S>).delete(handler::remove_property_type::<S>))
        .layer(DefaultBodyLimit::max(BODY_LIMIT))
}

#[derive(OpenApi)]
#[openapi(
    paths(handler::set_category, handler::remove_category, handler::set_property_type, handler::remove_property_type),
    components(schemas(types::CatalogImageInput, types::CatalogImageView))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
