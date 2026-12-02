mod city_queries;
mod extract;
mod handler_cities;
mod handler_public;
mod handler_regions;
mod language;
mod messages;
mod region_queries;
mod resolve;
mod routes;
mod service_cities;
mod service_public;
mod service_regions;
mod types;
mod validators;

use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use messages::{
    CITY_CODE_TAKEN, CITY_FIELD_INVALID, CITY_LAST_ACTIVE, CITY_NOT_FOUND, CITY_TIMEZONE_UNSUPPORTED,
    REGION_CITY_MISMATCH, REGION_FIELD_INVALID, REGION_LEVEL_INVALID, REGION_NOT_FOUND, REGION_PARENT_INVALID,
    REGION_SLUG_TAKEN,
};
pub use resolve::{active_city, resolve_optional_region, resolve_region, ResolvedRegion};

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::public_routes()
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::admin_routes()
}

#[derive(OpenApi)]
#[openapi(
    paths(
        handler_public::cities,
        handler_public::regions,
        handler_cities::list,
        handler_cities::get,
        handler_cities::create,
        handler_cities::update,
        handler_regions::list,
        handler_regions::get,
        handler_regions::create,
        handler_regions::update
    ),
    components(schemas(
        types::BoundsView,
        types::PublicCityView,
        types::AdminCityView,
        types::PublicRegionView,
        types::AdminRegionView,
        types::CreateCityInput,
        types::UpdateCityInput,
        types::CreateRegionInput,
        types::UpdateRegionInput
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
