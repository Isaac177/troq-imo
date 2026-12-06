pub mod media;
pub mod amenities;
pub mod property_types;
pub mod document_types;

mod activity;
pub mod detail;
mod analytics;
pub mod completeness;
mod catalog_docs;
mod catalog_routes;
mod categories;
mod listings;
mod template_media;
mod templates;
mod docs;
mod events;
mod facts;
mod http;
mod messages;
pub mod module_gate;
mod property;
mod revisions;
mod routes;
mod scope;
pub(crate) mod validation;

pub use categories::{active_codes as active_category_codes, ensure_selectable as ensure_category_selectable};
pub use property::service as property_service;
pub use property::types::{CreatePropertyInput, PropertyListQuery};
pub use property::queries::{find as find_property, lock as lock_property};
pub use property::types::{PropertyView, PROPERTY_STATUSES};
pub use routes::{admin_routes, guest_routes, owner_routes, public_routes};
pub use scope::{admin_property, ensure_moderator, property_for, property_for_actor};
pub use template_media::read::covers_for_templates;

pub fn openapi() -> utoipa::openapi::OpenApi {
    docs::document()
}
