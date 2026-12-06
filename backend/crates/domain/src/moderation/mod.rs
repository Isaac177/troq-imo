mod checks;
mod duplicates;
mod extract;
pub mod messages;
mod queries;
mod reasons_handler;
mod reasons_queries;
mod reasons_service;
pub mod reasons_types;
pub mod rules;
mod service;
mod settings_handler;
mod settings_service;
pub mod settings_types;
mod trust_detail;
mod trust_handler;
mod trust_list;
pub mod trust_list_types;
mod trust_queries;
mod trust_service;
pub mod trust_types;
pub mod text;
pub mod types;

pub use service::{ensure_report_reason_exists, evaluate, run_submit_checks, validated_report_reason};
pub use types::{Flag, Outcome};

use axum::routing::{get, post, put};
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
        .route("/trust/owners", get(trust_list::list::<S>))
        .route("/trust/owners/:owner_id", get(trust_handler::get::<S>))
        .route("/trust/owners/:owner_id/overview", get(trust_detail::handlers::get::<S>))
        .route("/trust/owners/:owner_id/sections/:key", get(trust_detail::handlers::section::<S>))
        .route("/trust/owners/:owner_id/events", get(trust_handler::events::<S>))
        .route("/trust/owners/:owner_id/verification", post(trust_handler::verification::<S>))
        .route("/trust/owners/:owner_id/strikes", post(trust_handler::strike_add::<S>))
        .route("/trust/owners/:owner_id/limit", post(trust_handler::limit::<S>))
        .route("/trust/strikes/:strike_id/revoke", post(trust_handler::strike_revoke::<S>))
        .route("/report-reasons", get(reasons_handler::list::<S>).post(reasons_handler::create::<S>))
        .route("/report-reasons/:code", axum::routing::patch(reasons_handler::update::<S>))
        .route("/moderation/settings", get(settings_handler::list::<S>))
        .route("/moderation/settings/:key", put(settings_handler::update::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        trust_handler::get, trust_detail::handlers::get, trust_detail::handlers::section, trust_handler::events, trust_handler::verification, trust_handler::strike_add,
        trust_handler::strike_revoke, trust_handler::limit, trust_handler::reasons, trust_list::list,
        settings_handler::list, settings_handler::update,
        reasons_handler::list, reasons_handler::create, reasons_handler::update
    ),
    components(schemas(
        trust_types::TrustView, trust_types::TrustEventView, trust_types::VerificationInput, trust_types::StrikeInput,
        trust_types::LimitInput, trust_types::RevokeInput, trust_types::ReportReasonView, trust_list_types::TrustOwnerView,
        settings_types::SettingView, settings_types::SettingInput,
        reasons_types::AdminReasonView, reasons_types::ReasonInput
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
