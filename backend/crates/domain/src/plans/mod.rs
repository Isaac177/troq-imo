mod category_handler;
mod category_query;
mod category_service;
mod category_types;
mod category_validators;
mod category_weights;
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
pub use quota::{ensure_can_activate, ensure_can_activate_listing};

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
        handler_admin::decide,
        category_handler::list,
        category_handler::replace,
        category_handler::usage
    ),
    components(schemas(
        types::SubscriptionPlanView,
        types::PlanQuotaView,
        types::PlanPaymentView,
        types::PlanPaymentDecisionView,
        category_types::PlanCategoryLimitView,
        category_types::CategoryLimitInput,
        category_types::SetCategoryLimitsInput,
        category_types::CategoryLimitsSaved,
        category_types::CategoryUsageItem,
        category_types::CategoryUsageView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
