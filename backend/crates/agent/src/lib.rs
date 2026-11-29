mod attachments;
mod budget;
mod config;
mod credits;
mod evidence;
#[cfg(test)]
mod evidence_cases_tests;
mod handler;
mod http;
mod links;
mod messages;
mod orchestrator;
mod prompt;
mod provider;
mod purchases;
mod queries;
mod replacement;
mod retention;
mod service;
mod service_extra;
mod tools;
mod types;

use axum::extract::DefaultBodyLimit;
use axum::routing::{get, patch, post};
use axum::Router;
use kernel::kernel::Kernel;
use kernel::KernelState;
use utoipa::OpenApi;

pub use config::AgentConfig;
pub use messages::*;

const CREATE_BODY_LIMIT: usize = 40 * 1024 * 1024;

#[derive(OpenApi)]
#[openapi(paths(handler::status, handler::list, handler::create, handler::get, handler::answer, handler::cancel, handler::retry, handler::evidence, handler::confirm, handler::reject, handler::usage, handler::forget, handler::batch, purchases::handler_owner::packs, purchases::handler_owner::list, purchases::handler_owner::create, purchases::handler_owner::cancel, purchases::handler_admin::packs, purchases::handler_admin::set_pack, purchases::handler_admin::list, purchases::handler_admin::decide))]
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
        .route("/agent/credit-purchases/:purchase_id/cancel", post(purchases::handler_owner::cancel::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/agent-credit-packs", get(purchases::handler_admin::packs::<S>))
        .route("/agent-credit-packs/:credits", patch(purchases::handler_admin::set_pack::<S>))
        .route("/agent-credit-purchases", get(purchases::handler_admin::list::<S>))
        .route("/agent-credit-purchases/:purchase_id/decide", post(purchases::handler_admin::decide::<S>))
}

pub async fn run_due_tasks(kernel: &Kernel, batch: i64) -> kernel::Result<usize> {
    orchestrator::run_due(kernel, batch).await
}

pub async fn purge_expired(kernel: &Kernel) -> kernel::Result<usize> {
    retention::purge_expired(kernel).await
}
