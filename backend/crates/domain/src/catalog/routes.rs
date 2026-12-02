use axum::extract::DefaultBodyLimit;
use axum::routing::{get, patch, post, put};
use axum::Router;
use kernel::KernelState;

use super::attributes::{handler_definition, handler_group, handler_mount};
use super::categories::{handler_admin, handler_public};
use super::category_amenities;
use super::options::{handler_option, handler_public as option_public, handler_set};
use super::rules::handler as rule_handler;
use super::schema::handler as schema_handler;

const IMPORT_BODY_LIMIT: usize = 4 * 1024 * 1024;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/categories", get(handler_public::tree::<S>))
        .route("/categories/:category_id/schema", get(schema_handler::public::<S>))
        .route("/option-sets/:key/options", get(option_public::list::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .merge(category_routes())
        .merge(attribute_routes())
        .merge(option_routes())
}

fn category_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/categories", get(handler_admin::list::<S>).post(handler_admin::create::<S>))
        .route("/categories/reorder", put(handler_admin::reorder::<S>))
        .route(
            "/categories/:category_id",
            get(handler_admin::get::<S>).patch(handler_admin::update::<S>).delete(handler_admin::retire::<S>),
        )
        .route("/categories/:category_id/amenities", get(category_amenities::handler::get::<S>).put(category_amenities::handler::set::<S>))
        .route("/categories/:category_id/cities", put(handler_admin::set_cities::<S>))
        .route("/categories/:category_id/schema", get(schema_handler::admin::<S>))
        .route("/categories/:category_id/rules", get(rule_handler::list::<S>).post(rule_handler::create::<S>))
        .route("/category-rules/:rule_id", patch(rule_handler::update::<S>).delete(rule_handler::delete::<S>))
}

fn attribute_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/categories/:category_id/attributes", get(handler_mount::list::<S>).post(handler_mount::create::<S>))
        .route("/category-attributes/:mount_id", patch(handler_mount::update::<S>).delete(handler_mount::delete::<S>))
        .route("/attributes", get(handler_definition::list::<S>).post(handler_definition::create::<S>))
        .route(
            "/attributes/:attribute_id",
            get(handler_definition::get::<S>).patch(handler_definition::update::<S>).delete(handler_definition::retire::<S>),
        )
        .route("/attribute-groups", get(handler_group::list::<S>).post(handler_group::create::<S>))
        .route("/attribute-groups/:group_id", patch(handler_group::update::<S>).delete(handler_group::retire::<S>))
}

fn option_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/option-sets", get(handler_set::list::<S>).post(handler_set::create::<S>))
        .route("/option-sets/:key", patch(handler_set::update::<S>).delete(handler_set::retire::<S>))
        .route("/option-sets/:key/options", get(handler_option::list::<S>).post(handler_option::create::<S>))
        .route(
            "/option-sets/:key/options/import",
            post(handler_option::import::<S>).layer(DefaultBodyLimit::max(IMPORT_BODY_LIMIT)),
        )
        .route("/options/:option_id", patch(handler_option::update::<S>).delete(handler_option::retire::<S>))
}
