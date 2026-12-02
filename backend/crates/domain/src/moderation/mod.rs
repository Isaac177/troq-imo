mod checks;
mod duplicates;
mod extract;
pub mod messages;
mod queries;
pub mod rules;
mod service;
mod trust_handler;
mod trust_queries;
mod trust_service;
pub mod trust_types;
pub mod text;
pub mod types;

pub use service::{ensure_report_reason_exists, evaluate, run_submit_checks, validated_report_reason};
pub use types::{Flag, Outcome};

use axum::routing::{get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/report-reasons", get(trust_handler::reasons::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/trust/owners/:owner_id", get(trust_handler::get::<S>))
        .route("/trust/owners/:owner_id/events", get(trust_handler::events::<S>))
        .route("/trust/owners/:owner_id/verification", post(trust_handler::verification::<S>))
        .route("/trust/owners/:owner_id/strikes", post(trust_handler::strike_add::<S>))
        .route("/trust/owners/:owner_id/limit", post(trust_handler::limit::<S>))
        .route("/trust/strikes/:strike_id/revoke", post(trust_handler::strike_revoke::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        trust_handler::get, trust_handler::events, trust_handler::verification, trust_handler::strike_add,
        trust_handler::strike_revoke, trust_handler::limit, trust_handler::reasons
    ),
    components(schemas(
        trust_types::TrustView, trust_types::TrustEventView, trust_types::VerificationInput, trust_types::StrikeInput,
        trust_types::LimitInput, trust_types::RevokeInput, trust_types::ReportReasonView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
