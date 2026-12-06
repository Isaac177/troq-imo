pub mod reservation;
pub mod case_file;
pub mod claim;
pub mod review;
pub mod task;

use axum::routing::get;
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/reservations/:reservation_id/overview", get(reservation::handlers::get::<S>))
        .route("/reservations/:reservation_id/sections/:key", get(reservation::handlers::section::<S>))
        .route("/cases/:case_id/overview", get(case_file::handlers::get::<S>))
        .route("/cases/:case_id/sections/:key", get(case_file::handlers::section::<S>))
        .route("/claims/:case_id/overview", get(claim::handlers::get::<S>))
        .route("/claims/:case_id/sections/:key", get(claim::handlers::section::<S>))
        .route("/reviews/:review_id/overview", get(review::handlers::get::<S>))
        .route("/reviews/:review_id/sections/:key", get(review::handlers::section::<S>))
        .route("/tasks/:task_id/overview", get(task::handlers::get::<S>))
        .route("/tasks/:task_id/sections/:key", get(task::handlers::section::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        reservation::handlers::get, reservation::handlers::section,
        case_file::handlers::get, case_file::handlers::section,
        claim::handlers::get, claim::handlers::section,
        review::handlers::get, review::handlers::section,
        task::handlers::get, task::handlers::section
    ),
    components(schemas(crate::detail::DetailOverview, crate::detail::SectionPage))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
