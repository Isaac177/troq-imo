use axum::routing::{delete, get, patch, post};
use axum::Router;
use kernel::KernelState;

use super::assignments::handler as assignments;
use super::availability::handler as availability;
use super::blocks::handler as blocks;
use super::calendar::handler as calendar;
use super::restrictions::handler as restrictions;
use super::unit_types::handler as unit_types;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/calendar/feeds/:city/:token", get(calendar::public_feed::<S>))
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
    Router::new()
        .route("/properties/:property_id/restrictions", get(restrictions::owner_list::<S>))
        .route("/restrictions/bulk", post(restrictions::owner_bulk::<S>))
        .route("/properties/:property_id/blocks", get(blocks::owner_list::<S>))
        .route("/blocks", post(blocks::owner_create::<S>))
        .route("/blocks/:block_id", get(blocks::owner_get::<S>).delete(blocks::owner_remove::<S>))
        .route("/availability", get(availability::owner_get::<S>))
        .route("/unit-assignments", post(assignments::owner_assign::<S>))
        .route("/unit-assignments/:assignment_id/move", post(assignments::owner_move::<S>))
        .route("/reservation-items/:item_id/unit-assignments", get(assignments::owner_history::<S>))
        .route("/reservation-items/:item_id/unit-options", get(assignments::owner_options::<S>))
        .route("/calendar", get(calendar::owner_get::<S>))
        .route("/calendar/inventory-default", post(calendar::owner_defaults::<S>))
        .route("/calendar/feed.ics", get(calendar::owner_feed_ics::<S>))
        .route(
            "/calendar/feed-tokens",
            get(calendar::owner_tokens::<S>).post(calendar::owner_token_create::<S>),
        )
        .route("/calendar/feed-tokens/:token_id", delete(calendar::owner_token_revoke::<S>))
        .route(
            "/properties/:property_id/unit-types",
            get(unit_types::owner_list::<S>).post(unit_types::owner_create::<S>),
        )
        .route(
            "/properties/:property_id/unit-types/:unit_type_id",
            patch(unit_types::owner_update::<S>).delete(unit_types::owner_archive::<S>),
        )
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/calendar", get(calendar::admin_get::<S>))
        .route("/blocks", get(blocks::admin_list::<S>).post(blocks::admin_create::<S>))
        .route("/blocks/:block_id/remove", post(blocks::admin_remove::<S>))
        .route("/inventory-defaults", post(calendar::admin_defaults::<S>))
        .route("/restrictions/bulk", post(restrictions::admin_bulk::<S>))
        .route(
            "/properties/:property_id/unit-types",
            get(unit_types::admin_list::<S>).post(unit_types::admin_create::<S>),
        )
        .route(
            "/properties/:property_id/unit-types/:unit_type_id",
            patch(unit_types::admin_update::<S>).delete(unit_types::admin_archive::<S>),
        )
}
