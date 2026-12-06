mod handler_admin;
mod handler_public;
mod ingest;
mod insights;
mod insights_engagement;
mod insights_visitors;
mod maintenance;
pub mod messages;
pub mod types;
mod validators;

use axum::routing::{get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/activity/events", post(handler_public::ingest_events::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/insights/visitors", get(handler_admin::visitors::<S>))
        .route("/insights/live", get(handler_admin::live::<S>))
        .route("/insights/search", get(handler_admin::search::<S>))
        .route("/insights/favourites", get(handler_admin::favourites::<S>))
        .route("/insights/sessions", get(handler_admin::sessions::<S>))
        .route("/insights/retention", get(handler_admin::retention::<S>).put(handler_admin::set_retention::<S>))
        .route("/insights/maintenance", post(handler_admin::run_maintenance::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        handler_public::ingest_events,
        handler_admin::visitors, handler_admin::live, handler_admin::search, handler_admin::favourites,
        handler_admin::sessions, handler_admin::retention, handler_admin::set_retention, handler_admin::run_maintenance
    ),
    components(schemas(
        types::EventInput, types::IngestInput, types::IngestResult, types::InsightsView,
        types::RetentionInput, types::RetentionView, types::MaintenanceView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
