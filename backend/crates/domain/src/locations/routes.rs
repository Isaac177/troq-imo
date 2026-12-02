use axum::routing::get;
use axum::Router;
use kernel::KernelState;

use super::{handler_cities, handler_public, handler_regions};

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/cities", get(handler_public::cities::<S>))
        .route("/regions", get(handler_public::regions::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/cities", get(handler_cities::list::<S>).post(handler_cities::create::<S>))
        .route("/cities/:code", get(handler_cities::get::<S>).patch(handler_cities::update::<S>))
        .route("/regions", get(handler_regions::list::<S>).post(handler_regions::create::<S>))
        .route(
            "/regions/:region_id",
            get(handler_regions::get::<S>).patch(handler_regions::update::<S>),
        )
}
