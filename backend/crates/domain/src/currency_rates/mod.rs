mod handlers;
pub mod convert;
pub mod messages;
mod queries;
pub mod quote;
mod service;
pub mod types;
mod validators;

use axum::routing::{get, put};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use messages::*;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/currency-rates", get(handlers::current::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/currency-rates/:currency", put(handlers::set::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(handlers::current, handlers::set),
    components(schemas(types::PublicRateView, types::SetRateInput))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
