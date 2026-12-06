use axum::routing::get;
use axum::Router;
use kernel::KernelState;

use super::activity::handler as activity;
use super::analytics::handler as analytics;
use super::property::handler;
use super::revisions::handler as revisions;
use super::document_types;
use super::property_types;

pub fn public_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route(
            "/property-types",
            get(property_types::handler::public_list::<S>),
        )
        .route(
            "/property-document-types",
            get(property_types::handler::public_document_types::<S>),
        )
        .merge(super::catalog_routes::public())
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
        .route(
            "/properties",
            get(handler::list::<S>).post(handler::create::<S>),
        )
        .route("/properties/:property_id", get(handler::get::<S>))
        .route(
            "/properties/:property_id/activity",
            get(activity::list::<S>),
        )
        .route(
            "/properties/:property_id/analytics",
            get(analytics::get::<S>),
        )
        .route("/owners/:owner_id/analytics", get(analytics::owner::<S>))
        .route("/offers/:offer_id/analytics", get(analytics::offer::<S>))
        .route(
            "/properties/:property_id/lifecycle",
            axum::routing::post(revisions::lifecycle::<S>),
        )
        .route(
            "/properties/:property_id/revisions",
            get(revisions::list::<S>).post(revisions::create::<S>),
        )
        .route(
            "/properties/:property_id/revisions/:revision_id",
            get(revisions::get::<S>).patch(revisions::update::<S>),
        )
        .route(
            "/properties/:property_id/revisions/:revision_id/readiness",
            get(revisions::readiness::<S>),
        )
        .route(
            "/properties/:property_id/revisions/:revision_id/submit",
            axum::routing::post(revisions::submit::<S>),
        )
        .route(
            "/properties/:property_id/revisions/:revision_id/withdraw",
            axum::routing::post(revisions::withdraw::<S>),
        )
        .merge(super::catalog_routes::owner())
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/analytics", get(analytics::platform::<S>))
        .route("/properties/:property_id/overview", get(super::detail::handlers::get::<S>))
        .route("/properties/:property_id/sections/:key", get(super::detail::handlers::section::<S>))
        .route(
            "/property-types",
            get(property_types::handler::admin_list::<S>)
                .post(property_types::handler::admin_create::<S>),
        )
        .route(
            "/property-types/:code",
            axum::routing::patch(property_types::handler::admin_update::<S>),
        )
        .route(
            "/property-document-types",
            get(document_types::handler::admin_list::<S>).post(document_types::handler::admin_create::<S>),
        )
        .route(
            "/property-document-types/:code",
            axum::routing::patch(document_types::handler::admin_update::<S>),
        )
        .merge(super::catalog_routes::admin())
}
