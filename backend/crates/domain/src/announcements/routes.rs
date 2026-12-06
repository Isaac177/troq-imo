use axum::extract::DefaultBodyLimit;
use axum::routing::{get, patch, post};
use super::seller_handler;
use axum::Router;
use kernel::KernelState;

use super::engagement;
use super::handler_admin::{self, summary};
use super::handler_admin_bulk;
use super::handler_admin_reports;
use super::handler_guest;
use super::handler_owner;
use super::handler_owner_lifecycle;
use super::handler_owner_media;
use super::handler_owner_threads;
use super::handler_public;
use super::revisions;

const MEDIA_BODY_LIMIT: usize = 8 * 1024 * 1024;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .merge(super::search_core::public_search_routes())
        .route("/listings/:listing_id", get(handler_public::detail::<S>))
        .route("/sellers/:owner_id", get(seller_handler::profile::<S>))
        .route(
            "/listings/:listing_id/engagement",
            post(engagement::handler::record::<S>),
        )
}

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route(
            "/sellers/:owner_id/follow",
            get(seller_handler::follow_get::<S>)
                .put(seller_handler::follow::<S>)
                .delete(seller_handler::unfollow::<S>),
        )
        .route("/sellers/following", get(seller_handler::following::<S>))
        .route("/sellers/:owner_id/contact", post(seller_handler::contact::<S>))
        .route("/listings/:listing_id/threads", post(handler_guest::start::<S>))
        .route("/listings/:listing_id/thread", get(handler_guest::thread::<S>))
        .route(
            "/listings/:listing_id/thread/messages",
            post(handler_guest::send::<S>),
        )
        .route(
            "/listings/:listing_id/contact",
            post(handler_guest::reveal::<S>),
        )
        .route(
            "/listings/:listing_id/reports",
            post(handler_guest::report::<S>),
        )
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/listings/:listing_id", get(handler_owner::get_by_offer::<S>))
        .route("/post-drafts", get(handler_owner::drafts::<S>))
        .route(
            "/owners/:owner_id/listings",
            get(handler_owner::list::<S>).post(handler_owner::create::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id",
            get(handler_owner::get::<S>).patch(handler_owner::update::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/readiness",
            get(handler_owner::readiness::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/submit",
            post(handler_owner_lifecycle::submit::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/pause",
            post(handler_owner_lifecycle::pause::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/resume",
            post(handler_owner_lifecycle::resume::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/renew",
            post(handler_owner_lifecycle::renew::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/remove",
            post(handler_owner_lifecycle::remove::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/media",
            get(handler_owner_media::list::<S>)
                .post(handler_owner_media::add::<S>)
                .layer(DefaultBodyLimit::max(MEDIA_BODY_LIMIT)),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/media/from-property",
            post(handler_owner_media::attach::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/media/reorder",
            post(handler_owner_media::reorder::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/media/:media_id",
            patch(handler_owner_media::update::<S>)
                .delete(handler_owner_media::remove::<S>)
                .layer(DefaultBodyLimit::max(MEDIA_BODY_LIMIT)),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions",
            get(revisions::list::<S>).post(revisions::create::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions/:revision_id",
            get(revisions::get::<S>).patch(revisions::update::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions/:revision_id/cancel",
            post(revisions::cancel::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions/:revision_id/media",
            post(revisions::add_media::<S>).layer(DefaultBodyLimit::max(MEDIA_BODY_LIMIT)),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions/:revision_id/media/from-property",
            post(revisions::attach_media::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions/:revision_id/media/reorder",
            post(revisions::reorder_media::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/revisions/:revision_id/media/:media_id",
            patch(revisions::update_media::<S>).delete(revisions::remove_media::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/threads",
            get(handler_owner_threads::list::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/threads/:thread_id",
            get(handler_owner_threads::messages::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/threads/:thread_id/messages",
            post(handler_owner_threads::send::<S>),
        )
        .route(
            "/owners/:owner_id/listings/:listing_id/contact-count",
            get(handler_owner_threads::contact_count::<S>),
        )
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .merge(super::search_core::admin_ranking_routes())
        .route("/listings", get(handler_admin::list::<S>))
        .route("/listings/summary", get(summary::<S>))
        .route("/listings/bulk-decision", post(handler_admin_bulk::bulk_decide::<S>))
        .route("/listings/:listing_id", get(handler_admin::detail::<S>))
        .route("/listings/:listing_id/overview", get(super::detail::handlers::get::<S>))
        .route("/listings/:listing_id/sections/:key", get(super::detail::handlers::section::<S>))
        .route("/listings/:listing_id/decide", post(handler_admin::decide::<S>))
        .route(
            "/listings/:listing_id/revisions/:revision_id",
            get(revisions::admin_get::<S>),
        )
        .route(
            "/listings/:listing_id/revisions/:revision_id/decide",
            post(revisions::admin_decide::<S>),
        )
        .route("/listing-reports", get(handler_admin_reports::list::<S>))
        .route(
            "/listing-reports/:report_id/decide",
            post(handler_admin_reports::decide::<S>),
        )
}
