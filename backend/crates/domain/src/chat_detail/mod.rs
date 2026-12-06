pub mod conversation;
pub mod report;

use axum::routing::get;
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/chat/conversations/:conversation_id/overview", get(conversation::handlers::get::<S>))
        .route("/chat/conversations/:conversation_id/sections/:key", get(conversation::handlers::section::<S>))
        .route("/chat/reports/:report_id/overview", get(report::handlers::get::<S>))
        .route("/chat/reports/:report_id/sections/:key", get(report::handlers::section::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        conversation::handlers::get, conversation::handlers::section,
        report::handlers::get, report::handlers::section
    ),
    components(schemas(crate::detail::DetailOverview, crate::detail::SectionPage))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
