mod amounts;
mod http;
mod messages;
mod scope;
mod settings;
mod validators;

pub mod admin;
pub mod commission;
pub mod credits;
pub mod settlements;
pub mod settlement_writes;
pub mod payouts;
pub mod topups;

pub use settlements::{get_settlement, list_settlements, SettlementDetailView, SettlementItemView, SettlementView};

use axum::Router;
use kernel::KernelState;

pub use messages::*;
pub use scope::ensure_owner as ensure_owner_in_city;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
}

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    http::owner_routes::<S>()
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    http::admin_routes::<S>()
}

pub fn openapi() -> utoipa::openapi::OpenApi {
    http::document()
}
