mod admin_view;
mod bulk_types;
mod clear_fields;
mod contact_mask;
mod engagement;
mod events;
mod extract;
mod facets;
mod features;
mod handler_admin;
mod handler_admin_bulk;
mod handler_admin_reports;
mod handler_guest;
mod handler_owner;
mod handler_owner_lifecycle;
mod handler_owner_media;
mod handler_owner_threads;
mod handler_public;
mod jobs;
mod kind_conflict;
mod media_attach;
mod media_reorder;
mod media_service;
mod media_sources;
mod media_view;
mod messages;
mod offer_inputs;
mod owner_view;
mod property_record;
mod proposal;
mod query_drafts;
mod public_view;
mod query_admin;
mod query_media;
mod query_owner;
mod query_public;
mod query_report;
mod query_thread;
mod readiness;
mod readiness_check;
#[cfg(test)]
mod readiness_db_tests;
mod report_service;
mod revision_inputs;
mod revisions;
mod routes;
mod search;
mod service;
mod service_admin;
mod service_bulk;
mod service_create;
mod service_lifecycle;
mod service_public;
mod service_scope;
mod service_update;
mod seller_handler;
mod seller_query;
mod seller_service;
mod seller_view;
mod sql;
mod standalone_catalog;
mod standalone_queries;
mod standalone_validators;
mod thread_service;
mod types;
mod validators;

use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use jobs::{expire_offers, remind_expiring};
pub use media_attach::attach_property_media;
pub use media_service::add as add_offer_media;
pub use media_sources::offer_photo_sources;
pub use owner_view::OfferOwnerView;
pub use readiness_check::{offer_readiness, OfferReadiness};
pub use revisions::{
    cancel_revision, create_revision, decide_revision, revision_detail, revision_list,
    update_revision, OfferRevisionDecisionInput, OfferRevisionView,
};
pub use service::{create as create_offer, owner_detail as offer_detail, owner_list as offer_list};
pub use service_lifecycle::submit as submit_offer;
pub use service_update::update as update_offer;
pub use types::{
    AddOfferMediaInput, AttachPropertyMediaInput, CreateOfferInput, OfferActionInput,
    OwnerOfferQuery, UpdateOfferInput,
};

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::public_routes()
}

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::guest_routes()
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    routes::owner_routes()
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
        handler_public::list,
        handler_public::detail,
        seller_handler::profile,
        seller_handler::follow_get,
        seller_handler::follow,
        seller_handler::unfollow,
        seller_handler::contact,
        seller_handler::following,
        facets::handler::get,
        search::handler::get,
        engagement::handler::record,
        handler_owner::list,
        handler_owner::create,
        handler_owner::get,
        handler_owner::get_by_offer,
        handler_owner::drafts,
        handler_owner::update,
        handler_owner::readiness,
        handler_owner::kind_availability,
        handler_owner_lifecycle::submit,
        handler_owner_lifecycle::pause,
        handler_owner_lifecycle::resume,
        handler_owner_lifecycle::renew,
        handler_owner_lifecycle::remove,
        handler_owner_media::list,
        handler_owner_media::add,
        handler_owner_media::attach,
        handler_owner_media::update,
        handler_owner_media::remove,
        handler_owner_media::reorder,
        revisions::handler::list,
        revisions::handler::create,
        revisions::handler::get,
        revisions::handler::update,
        revisions::handler::cancel,
        revisions::handler::add_media,
        revisions::handler::attach_media,
        revisions::handler::reorder_media,
        revisions::handler::update_media,
        revisions::handler::remove_media,
        revisions::admin_handler::admin_get,
        revisions::admin_handler::admin_decide,
        handler_owner_threads::list,
        handler_owner_threads::messages,
        handler_owner_threads::send,
        handler_owner_threads::contact_count,
        handler_guest::start,
        handler_guest::thread,
        handler_guest::send,
        handler_guest::reveal,
        handler_guest::report,
        handler_admin::list,
        handler_admin::summary,
        handler_admin::detail,
        handler_admin::decide,
        handler_admin_bulk::bulk_decide,
        handler_admin_reports::list,
        handler_admin_reports::decide
    ),
    components(schemas(
        public_view::PublicOfferItem,
        seller_view::SellerProfile,
        seller_view::FollowState,
        public_view::PublicOfferDetail,
        public_view::OfferPhotoView,
        public_view::PublicAmenityView,
        facets::types::OfferFacets,
        search::types::OfferSuggestions,
        search::types::SuggestOffer,
        search::types::SuggestNeighborhood,
        search::types::SuggestType,
        facets::types::FacetOption,
        facets::types::FacetThreshold,
        facets::types::FacetBucket,
        facets::types::FacetRange,
        facets::types::FacetFlag,
        facets::types::FacetAmenity,
        owner_view::OfferOwnerView,
        owner_view::OfferThreadView,
        owner_view::OfferMessageView,
        owner_view::OfferThreadMessages,
        owner_view::OfferContactCountView,
        owner_view::OfferWhatsappView,
        media_view::OfferMediaView,
        media_view::OfferMediaRemoved,
        admin_view::AdminOfferItem,
        admin_view::AdminOfferDetail,
        admin_view::AdminOfferOwnerView,
        admin_view::AdminKindSummary,
        admin_view::AdminStatusCount,
        admin_view::AdminOffersSummary,
        bulk_types::BulkOfferTarget,
        bulk_types::BulkDecisionInput,
        bulk_types::BulkDecisionItem,
        bulk_types::BulkDecisionResult,
        admin_view::AdminReportItem,
        admin_view::OfferReportCreated,
        admin_view::OfferReportDecision,
        types::OfferActionView,
        readiness_check::OfferReadiness,
        kind_conflict::KindAvailability,
        revisions::OfferRevisionSummaryView,
        revisions::OfferRevisionView,
        revisions::OfferRevisionPhotoView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
