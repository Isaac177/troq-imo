mod attachments;
mod config;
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
mod queries;
mod replacement;
mod service;
mod tools;
mod types;

use axum::extract::DefaultBodyLimit;
use axum::routing::{get, post};
use axum::Router;
use kernel::kernel::Kernel;
use kernel::KernelState;
use utoipa::OpenApi;

pub use config::AgentConfig;
pub use messages::*;

const CREATE_BODY_LIMIT: usize = 40 * 1024 * 1024;

#[derive(OpenApi)]
#[openapi(paths(handler::status, handler::list, handler::create, handler::get, handler::answer, handler::cancel, handler::retry, handler::evidence, handler::confirm, handler::reject))]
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
        .route("/agent/tasks/:task_id", get(handler::get::<S>))
        .route("/agent/tasks/:task_id/answers", post(handler::answer::<S>))
        .route("/agent/tasks/:task_id/cancel", post(handler::cancel::<S>))
        .route("/agent/tasks/:task_id/retry", post(handler::retry::<S>))
        .route("/agent/evidence", get(handler::evidence::<S>))
        .route("/agent/evidence/:evidence_id/confirm", post(handler::confirm::<S>))
        .route("/agent/evidence/:evidence_id/reject", post(handler::reject::<S>))
}

pub async fn run_due_tasks(kernel: &Kernel, batch: i64) -> kernel::Result<usize> {
    orchestrator::run_due(kernel, batch).await
}
