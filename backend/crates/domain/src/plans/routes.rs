use axum::routing::{get, patch, post};
use axum::Router;
use kernel::KernelState;

use super::{category_handler, handler_admin, handler_owner};

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/owners/:owner_id/plan", get(handler_owner::quota::<S>))
        .route("/owners/:owner_id/plan/category-usage", get(category_handler::usage::<S>))
        .route("/owners/:owner_id/plans", get(handler_owner::plans::<S>))
        .route("/owners/:owner_id/plan-payments", get(handler_owner::payments::<S>).post(handler_owner::request::<S>))
        .route("/owners/:owner_id/plan-payments/:payment_id/cancel", post(handler_owner::cancel::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/plans", get(handler_admin::list::<S>).post(handler_admin::create::<S>))
        .route("/plans/:plan_id", patch(handler_admin::update::<S>))
        .route("/plans/:plan_id/category-limits", get(category_handler::list::<S>).put(category_handler::replace::<S>))
        .route("/plan-payments", get(handler_admin::payments::<S>))
        .route("/plan-payments/:payment_id/decide", post(handler_admin::decide::<S>))
}
