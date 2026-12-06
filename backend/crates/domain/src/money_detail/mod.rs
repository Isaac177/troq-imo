pub mod credit_account;
pub mod credit_movement;
pub mod credit_purchase;
pub mod plan;
pub mod plan_payment;
pub mod settlement;

use axum::routing::get;
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/commission-settlements/:settlement_id/overview", get(settlement::handlers::get::<S>))
        .route("/commission-settlements/:settlement_id/sections/:key", get(settlement::handlers::section::<S>))
        .route("/credits/owners/:owner_id/overview", get(credit_account::handlers::get::<S>))
        .route("/credits/owners/:owner_id/sections/:key", get(credit_account::handlers::section::<S>))
        .route("/plans/:plan_id/overview", get(plan::handlers::get::<S>))
        .route("/plans/:plan_id/sections/:key", get(plan::handlers::section::<S>))
        .route("/plan-payments/:payment_id/overview", get(plan_payment::handlers::get::<S>))
        .route("/plan-payments/:payment_id/sections/:key", get(plan_payment::handlers::section::<S>))
        .route("/agent-credit-movements/:movement_id/overview", get(credit_movement::handlers::get::<S>))
        .route("/agent-credit-movements/:movement_id/sections/:key", get(credit_movement::handlers::section::<S>))
        .route("/agent-credit-purchases/:purchase_id/overview", get(credit_purchase::handlers::get::<S>))
        .route("/agent-credit-purchases/:purchase_id/sections/:key", get(credit_purchase::handlers::section::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        plan_payment::handlers::get, plan_payment::handlers::section,
        credit_purchase::handlers::get, credit_purchase::handlers::section,
        credit_movement::handlers::get, credit_movement::handlers::section,
        plan::handlers::get, plan::handlers::section,
        settlement::handlers::get, settlement::handlers::section,
        credit_account::handlers::get, credit_account::handlers::section
    ),
    components(schemas(crate::detail::DetailOverview, crate::detail::SectionPage))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
