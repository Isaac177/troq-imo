#[cfg(test)]
mod db_tests;
mod events;
mod extract;
mod handler_admin;
mod handler_owner;
mod jobs;
mod messages;
mod query;
mod query_payment;
mod quota;
mod routes;
mod service_owner;
mod service_payment;
mod service_plans;
mod types;
mod validators;

use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use jobs::{expire_subscriptions, remind_expiring_subscriptions};
pub use messages::*;
pub use quota::ensure_can_activate;

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::owner_routes()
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
        handler_owner::quota,
        handler_owner::plans,
        handler_owner::payments,
        handler_owner::request,
        handler_owner::cancel,
        handler_admin::list,
        handler_admin::create,
        handler_admin::update,
        handler_admin::payments,
        handler_admin::decide
    ),
    components(schemas(
        types::SubscriptionPlanView,
        types::PlanQuotaView,
        types::PlanPaymentView,
        types::PlanPaymentDecisionView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
