use utoipa::OpenApi;

use super::amenities::handler as amenities;
use super::categories::handler as categories;
use super::listings::admin_handler as listings;
use super::media::handler as media;
use super::media::reorder_handler as media_reorder;
use super::offer_kinds::handler as offer_kinds;
use super::property_types::handler as property_types;
use super::template_media::handler as template_media;
use super::templates::handler as templates;

#[derive(OpenApi)]
#[openapi(paths(
    categories::public_catalog,
    categories::admin_list,
    categories::admin_create,
    categories::admin_update,
    amenities::admin_groups,
    amenities::admin_group_create,
    amenities::admin_group_update,
    amenities::admin_amenities,
    amenities::admin_amenity_create,
    amenities::admin_amenity_update,
    offer_kinds::public_list,
    offer_kinds::admin_list,
    offer_kinds::admin_create,
    offer_kinds::admin_update,
    property_types::public_list,
    property_types::public_document_types,
    property_types::admin_list,
    property_types::admin_create,
    property_types::admin_update,
    media::owner_list,
    media::owner_add,
    media::owner_update,
    media::owner_remove,
    media_reorder::owner_reorder,
    media::owner_content,
    media::admin_list,
    media::admin_add,
    media::admin_update,
    media::admin_remove,
    media_reorder::admin_reorder,
    media::admin_content,
    templates::owner_list,
    templates::owner_create,
    templates::owner_update,
    templates::admin_list,
    templates::admin_create,
    templates::admin_update,
    template_media::owner_list,
    template_media::owner_add,
    template_media::owner_update,
    template_media::owner_remove,
    template_media::owner_content,
    template_media::admin_list,
    template_media::admin_add,
    template_media::admin_update,
    template_media::admin_remove,
    template_media::admin_content,
    listings::queue,
    listings::revision,
    listings::decide,
    listings::list,
    listings::get,
    listings::revisions,
    listings::create,
    listings::update,
    listings::suspend,
    listings::reinstate,
    listings::lifecycle,
))]
struct CatalogDoc;

pub fn document() -> utoipa::openapi::OpenApi {
    CatalogDoc::openapi()
}
