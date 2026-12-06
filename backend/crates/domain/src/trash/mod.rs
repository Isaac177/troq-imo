mod cleanup;
mod graph;
mod handler;
mod kinds;
pub mod messages;
mod purger;
mod queries;
mod service;
pub mod types;

use axum::routing::{get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/trash", get(handler::list::<S>))
        .route("/trash/:kind/:id", post(handler::delete::<S>))
        .route("/trash/:kind/:id/restore", post(handler::restore::<S>))
        .route("/trash/:kind/:id/purge", post(handler::purge::<S>))
        .route("/data-cleanup/scan", get(handler::scan::<S>))
        .route("/data-cleanup/preview", post(handler::preview::<S>))
        .route("/data-cleanup/run", post(handler::run::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(handler::list, handler::delete, handler::restore, handler::purge, handler::scan, handler::preview, handler::run),
    components(schemas(
        types::TrashItemView, types::DeleteInput, types::PurgeInput, types::TableCount, types::PurgeReport,
        types::TrashActionView, types::CleanupTargetView, types::CleanupScanView, types::CleanupInput
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
