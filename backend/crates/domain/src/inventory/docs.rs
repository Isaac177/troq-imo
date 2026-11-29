use utoipa::OpenApi;

use super::assignments::handler as assignments;
use super::availability::handler as availability;
use super::blocks::handler as blocks;
use super::calendar::handler as calendar;
use super::restrictions::handler as restrictions;
use super::unit_types::handler as unit_types;

#[derive(OpenApi)]
#[openapi(paths(
    restrictions::owner_list,
    restrictions::owner_bulk,
    restrictions::admin_bulk,
    blocks::owner_create,
    blocks::owner_list,
    blocks::owner_get,
    blocks::owner_remove,
    blocks::admin_list,
    blocks::admin_create,
    blocks::admin_remove,
    availability::owner_get,
    assignments::owner_assign,
    assignments::owner_move,
    assignments::owner_history,
    assignments::owner_options,
    calendar::owner_get,
    calendar::admin_get,
    calendar::owner_defaults,
    calendar::admin_defaults,
    calendar::owner_feed_ics,
    calendar::owner_tokens,
    calendar::owner_token_create,
    calendar::owner_token_revoke,
    calendar::public_feed,
    unit_types::owner_list,
    unit_types::owner_create,
    unit_types::owner_update,
    unit_types::owner_archive,
    unit_types::admin_list,
    unit_types::admin_create,
    unit_types::admin_update,
    unit_types::admin_archive,
))]
struct InventoryDoc;

pub fn document() -> utoipa::openapi::OpenApi {
    InventoryDoc::openapi()
}
