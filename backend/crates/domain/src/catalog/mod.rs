mod attributes;
mod categories;
mod category_amenities;
mod db;
mod extract;
mod locale;
pub mod messages;
mod options;
mod routes;
pub mod rules;
pub mod schema;
pub mod validation;
pub mod vocab;

use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use rules::{check_listing, check_price, effective_for as effective_rules_for, ListingRuleInput};
pub use schema::{load_effective, load_unchecked, EffectiveSchema};
pub use validation::{into_result as violations_into_result, validate_attributes, Violation};

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::public_routes()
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
        categories::handler_public::tree,
        categories::handler_admin::list,
        categories::handler_admin::get,
        categories::handler_admin::create,
        categories::handler_admin::update,
        categories::handler_admin::reorder,
        categories::handler_admin::set_cities,
        categories::handler_admin::retire,
        attributes::handler_definition::list,
        attributes::handler_definition::get,
        attributes::handler_definition::create,
        attributes::handler_definition::update,
        attributes::handler_definition::retire,
        attributes::handler_group::list,
        attributes::handler_group::create,
        attributes::handler_group::update,
        attributes::handler_group::retire,
        attributes::handler_mount::list,
        attributes::handler_mount::create,
        attributes::handler_mount::update,
        attributes::handler_mount::delete,
        options::handler_public::list,
        options::handler_set::list,
        options::handler_set::create,
        options::handler_set::update,
        options::handler_set::retire,
        options::handler_option::list,
        options::handler_option::create,
        options::handler_option::import,
        options::handler_option::update,
        options::handler_option::retire,
        category_amenities::handler::get,
        category_amenities::handler::set,
        rules::handler::list,
        rules::handler::create,
        rules::handler::update,
        rules::handler::delete,
        schema::handler::public,
        schema::handler::admin
    ),
    components(schemas(
        schema::view::SchemaView,
        schema::view::SchemaCategoryView,
        schema::view::CrumbView,
        schema::view::RulesView,
        schema::view::GroupView,
        schema::view::AttributeView,
        schema::view::OptionView,
        categories::types::RuleFields,
        categories::types::CategoryTranslationInput,
        categories::types::CreateCategoryInput,
        categories::types::UpdateCategoryInput,
        categories::types::ReorderCategoriesInput,
        categories::types::CityToggleInput,
        categories::types::SetCategoryCitiesInput,
        categories::types::CategoryNode,
        categories::types::AdminCategoryItem,
        categories::types::CategoryTranslationView,
        categories::types::OwnRulesView,
        categories::types::AdminCategoryDetail,
        attributes::types_group::GroupTranslation,
        attributes::types_group::CreateGroupInput,
        attributes::types_group::UpdateGroupInput,
        attributes::types_group::AdminGroupView,
        attributes::types_definition::AttributeTranslation,
        attributes::types_definition::CreateDefinitionInput,
        attributes::types_definition::UpdateDefinitionInput,
        attributes::types_definition::AdminDefinitionItem,
        attributes::types_definition::AdminDefinitionDetail,
        attributes::types_mount::CreateMountInput,
        attributes::types_mount::UpdateMountInput,
        attributes::types_mount::MountView,
        options::types::OptionLabel,
        options::types::CreateOptionSetInput,
        options::types::UpdateOptionSetInput,
        options::types::CreateOptionInput,
        options::types::UpdateOptionInput,
        options::types::ImportOptionRow,
        options::types::ImportOptionsInput,
        options::types::ImportResult,
        options::types::AdminOptionSetItem,
        options::types::AdminOptionItem,
        category_amenities::types::SetCategoryAmenitiesInput,
        category_amenities::types::AmenityChoice,
        category_amenities::types::AmenityGroupChoice,
        category_amenities::types::CategoryAmenitiesView,
        rules::types::RuleLabel,
        rules::types::CreateRuleInput,
        rules::types::UpdateRuleInput,
        rules::types::RuleView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
