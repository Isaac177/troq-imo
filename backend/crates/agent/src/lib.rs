mod attachments;
mod budget;
mod config;
mod consumption_detail;
mod credit_admin;
mod credits;
mod drafts;
mod category_queries;
mod evidence;
mod evidence_numbers;
#[cfg(test)]
mod evidence_cases_tests;
mod fact_specs;
mod field_assist;
mod field_assist_types;
mod handler;
mod handler_assist;
mod http;
mod links;
mod messages;
mod observation_queries;
mod region_queries;
mod option_queries;
mod orchestrator;
mod pricing;
mod prompt;
mod provider;
mod questions;
mod purchases;
mod queries;
mod question_queries;
mod replacement;
mod retention;
mod service;
mod service_answer;
mod service_extra;
mod tools;
mod types;

use axum::extract::DefaultBodyLimit;
use axum::routing::{get, patch, post, put};
use axum::Router;
use kernel::kernel::Kernel;
use kernel::KernelState;
use utoipa::OpenApi;

pub use config::AgentConfig;
pub use messages::*;
pub use purchases::settle::{owns as is_purchase_reference, settle as settle_purchase};

const CREATE_BODY_LIMIT: usize = 40 * 1024 * 1024;

#[derive(OpenApi)]
#[openapi(paths(handler::status, handler::list, handler::create, handler::get, handler::answer, handler::cancel, handler::retry, handler::evidence, handler::confirm, handler::reject, handler::usage, handler::forget, handler::batch, handler_assist::field_assist, drafts::handler::list, drafts::handler::create, drafts::handler::get, drafts::handler::save, drafts::handler::discard, drafts::handler::add_photo, drafts::handler::remove_photo, drafts::handler::attach, purchases::handler_owner::packs, purchases::handler_owner::list, purchases::handler_owner::create, purchases::handler_owner::cancel, purchases::handler_owner::check, purchases::handler_admin::packs, credit_admin::handler_pricing::pricing, credit_admin::handler_pricing::set_pricing, credit_admin::handler_pricing::terms, credit_admin::handler_pricing::set_terms, credit_admin::handler_pricing::adjust, credit_admin::handler_packs::create_pack, credit_admin::handler_packs::update_pack, credit_admin::handler_packs::order_packs, credit_admin::handler_consumption::summary, credit_admin::handler_consumption::owners, credit_admin::handler_consumption::ledger, credit_admin::handler_consumption::tasks, credit_admin::handler_owner::ledger, purchases::handler_admin::list, purchases::handler_admin::summary, purchases::handler_admin::movements, consumption_detail::handlers::get, consumption_detail::handlers::section))]
struct AgentDoc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    AgentDoc::openapi()
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/agent/status", get(handler::status::<S>))
        .route("/agent/tasks", get(handler::list::<S>).post(handler::create::<S>).layer(DefaultBodyLimit::max(CREATE_BODY_LIMIT)))
        .route("/agent/usage", get(handler::usage::<S>))
        .route("/property-drafts", get(drafts::handler::list::<S>).post(drafts::handler::create::<S>))
        .route("/property-drafts/:draft_id", get(drafts::handler::get::<S>).put(drafts::handler::save::<S>).delete(drafts::handler::discard::<S>))
        .route("/property-drafts/:draft_id/photos", post(drafts::handler::add_photo::<S>).layer(DefaultBodyLimit::max(CREATE_BODY_LIMIT)))
        .route("/property-drafts/:draft_id/attach", post(drafts::handler::attach::<S>))
        .route("/property-draft-photos/:photo_id", axum::routing::delete(drafts::handler::remove_photo::<S>))
        .route("/agent/field-assist", post(handler_assist::field_assist::<S>).layer(DefaultBodyLimit::max(CREATE_BODY_LIMIT)))
        .route("/agent/tasks/batch", post(handler::batch::<S>).layer(DefaultBodyLimit::max(CREATE_BODY_LIMIT)))
        .route("/agent/tasks/:task_id", get(handler::get::<S>).delete(handler::forget::<S>))
        .route("/agent/tasks/:task_id/answers", post(handler::answer::<S>))
        .route("/agent/tasks/:task_id/cancel", post(handler::cancel::<S>))
        .route("/agent/tasks/:task_id/retry", post(handler::retry::<S>))
        .route("/agent/evidence", get(handler::evidence::<S>))
        .route("/agent/evidence/:evidence_id/confirm", post(handler::confirm::<S>))
        .route("/agent/evidence/:evidence_id/reject", post(handler::reject::<S>))
        .route("/agent/credit-packs", get(purchases::handler_owner::packs::<S>))
        .route("/agent/credit-purchases", get(purchases::handler_owner::list::<S>).post(purchases::handler_owner::create::<S>))
        .route("/agent/credit-purchases/:purchase_id", get(purchases::handler_owner::check::<S>))
        .route("/agent/credit-purchases/:purchase_id/cancel", post(purchases::handler_owner::cancel::<S>))
        .route("/agent/credit-ledger", get(credit_admin::handler_owner::ledger::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/agent-credit-packs", get(purchases::handler_admin::packs::<S>).post(credit_admin::handler_packs::create_pack::<S>))
        .route("/agent-credit-packs/order", put(credit_admin::handler_packs::order_packs::<S>))
        .route("/agent-credit-packs/:credits", patch(credit_admin::handler_packs::update_pack::<S>))
        .route("/agent-pricing", get(credit_admin::handler_pricing::pricing::<S>).put(credit_admin::handler_pricing::set_pricing::<S>))
        .route("/agent-owner-terms", get(credit_admin::handler_pricing::terms::<S>))
        .route("/agent-owner-terms/:owner_id", put(credit_admin::handler_pricing::set_terms::<S>))
        .route("/agent-credit-adjustments", post(credit_admin::handler_pricing::adjust::<S>))
        .route("/agent-consumption/summary", get(credit_admin::handler_consumption::summary::<S>))
        .route("/agent-consumption/owners", get(credit_admin::handler_consumption::owners::<S>))
        .route("/agent-consumption/owners/:owner_id/ledger", get(credit_admin::handler_consumption::ledger::<S>))
        .route("/agent-consumption/owners/:owner_id/tasks", get(credit_admin::handler_consumption::tasks::<S>))
        .route("/agent-consumption/owners/:owner_id/overview", get(consumption_detail::handlers::get::<S>))
        .route("/agent-consumption/owners/:owner_id/sections/:key", get(consumption_detail::handlers::section::<S>))
        .route("/agent-credit-purchases", get(purchases::handler_admin::list::<S>))
        .route("/agent-credit-purchases/summary", get(purchases::handler_admin::summary::<S>))
        .route("/agent-credit-movements", get(purchases::handler_admin::movements::<S>))
}

pub async fn run_due_tasks(kernel: &Kernel, batch: i64) -> kernel::Result<usize> {
    orchestrator::run_due(kernel, batch).await
}

pub async fn purge_expired(kernel: &Kernel) -> kernel::Result<usize> {
    retention::purge_expired(kernel).await
}
