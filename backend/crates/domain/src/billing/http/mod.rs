mod admin_credits;
mod admin_rates;
pub(crate) mod extract;
mod owner;

use axum::routing::{get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

use super::topups;

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/credits", get(owner::summary::<S>))
        .route("/credits/ledger", get(owner::ledger::<S>))
        .route("/credits/topups", get(topups::handlers::list::<S>).post(topups::handlers::start::<S>))
        .route("/credits/topups/:topup_id", get(topups::handlers::status::<S>))
        .route("/commission-settlements", get(crate::billing::settlements::settlements::<S>))
        .route("/commission-settlements/:settlement_id", get(crate::billing::settlements::settlement::<S>))
        .route("/owners/:owner_id/payout-account", get(crate::billing::payouts::owner_get::<S>).put(crate::billing::payouts::owner_set::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route(
            "/commission/owners/:owner_id/rate",
            get(admin_rates::current::<S>).post(admin_rates::set::<S>),
        )
        .route("/commission/owners/:owner_id/rate/history", get(admin_rates::history::<S>))
        .route("/credits/accounts", get(admin_credits::list::<S>))
        .route("/credits/summary", get(admin_credits::summary::<S>))
        .route("/credits/owners/:owner_id", get(admin_credits::detail::<S>))
        .route("/credits/owners/:owner_id/ledger", get(admin_credits::ledger_page::<S>))
        .route("/credits/owners/:owner_id/topup", post(admin_credits::topup::<S>))
        .route("/credits/owners/:owner_id/adjust", post(admin_credits::adjust::<S>))
        .route("/owners/:owner_id/payout-account", get(crate::billing::payouts::admin_get::<S>))
        .route("/commission-settlements", get(crate::billing::settlements::admin_settlements::<S>).post(crate::billing::settlement_writes::create_handler::<S>))
        .route("/commission-settlements/:batch_id", get(crate::billing::settlements::admin_settlement::<S>))
        .route("/commission-settlements/:batch_id/approve", post(crate::billing::settlement_writes::approve_handler::<S>))
        .route("/commission-settlements/:batch_id/pay", post(crate::billing::settlement_writes::pay_handler::<S>))
        .route("/commission-settlements/:batch_id/fail", post(crate::billing::settlement_writes::fail_handler::<S>))
}

#[derive(OpenApi)]
#[openapi(paths(
    owner::summary,
    owner::ledger,
    topups::handlers::start,
    topups::handlers::list,
    topups::handlers::status,
    crate::billing::settlements::settlements,
    crate::billing::settlements::settlement,
    crate::billing::payouts::owner_get,
    crate::billing::payouts::owner_set,
    crate::billing::payouts::admin_get,
    crate::billing::settlement_writes::create_handler,
    crate::billing::settlements::admin_settlements,
    crate::billing::settlements::admin_settlement,
    crate::billing::settlement_writes::approve_handler,
    crate::billing::settlement_writes::pay_handler,
    crate::billing::settlement_writes::fail_handler,
    admin_rates::current,
    admin_rates::history,
    admin_rates::set,
    admin_credits::list,
    admin_credits::summary,
    admin_credits::detail,
    admin_credits::ledger_page,
    admin_credits::topup,
    admin_credits::adjust,
), components(schemas(
    crate::billing::settlements::SettlementView,
    crate::billing::settlements::SettlementItemView,
    crate::billing::settlements::SettlementDetailView,
    crate::billing::payouts::PayoutAccountView,
    crate::billing::payouts::PayoutAccountInput,
    crate::billing::settlement_writes::CreateSettlementInput,
    crate::billing::settlement_writes::SettlementActionInput,
)))]
struct BillingDoc;

pub fn document() -> utoipa::openapi::OpenApi {
    BillingDoc::openapi()
}
