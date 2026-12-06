use axum::routing::{delete, get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

use super::onboarding::handlers;
use super::onboarding::types::{
    AddDocumentInput, AdminApplicationView, AdminOwnerView, ApplicationFilter, ApplicationInput,
    ApplicationView, BecomeOwnerInput, BecomeOwnerView, OwnerDecisionInput, OwnerDocumentView, OwnerStatusInput, OwnerStatusView, OperationNotice,
};
use super::onboarding::DocumentReview;

pub fn public_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
}

pub fn guest_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new().route("/owner", post(handlers::become_owner::<S>))
}

pub fn owner_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
        .route("/applications", get(handlers::list_mine::<S>).post(handlers::save::<S>))
        .route("/applications/:application_id/submit", post(handlers::submit::<S>))
        .route("/applications/:application_id/withdraw", post(handlers::withdraw::<S>))
        .route("/applications/:application_id/documents", post(handlers::add_document::<S>))
        .route("/applications/:application_id/documents/:document_id", delete(handlers::remove_document::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
        .route("/owner-applications", get(handlers::admin_list::<S>))
        .route("/owner-applications/:application_id", get(handlers::admin_detail::<S>))
        .route("/owner-applications/:application_id/decision", post(handlers::admin_decide::<S>))
        .route("/owner-applications/:application_id/documents/:document_id/review", post(handlers::admin_review_document::<S>))
        .route("/owner-applications/:application_id/overview", get(super::application_detail::handlers::get::<S>))
        .route("/owner-applications/:application_id/sections/:key", get(super::application_detail::handlers::section::<S>))
        .route("/owners", get(handlers::admin_owners::<S>))
        .route("/owners/:owner_id/status", post(handlers::admin_owner_status::<S>))
        .route("/owners/:owner_id/overview", get(super::detail::handlers::get::<S>))
        .route("/owners/:owner_id/sections/:key", get(super::detail::handlers::section::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        handlers::list_mine, handlers::save, handlers::submit, handlers::withdraw,
        handlers::add_document, handlers::remove_document, handlers::admin_list, handlers::admin_detail,
        handlers::admin_decide, handlers::admin_review_document, handlers::admin_owners, handlers::admin_owner_status,
        handlers::become_owner,
        super::detail::handlers::get, super::detail::handlers::section,
        super::application_detail::handlers::get, super::application_detail::handlers::section
    ),
    components(schemas(
        ApplicationInput, ApplicationView, ApplicationFilter, AddDocumentInput, OwnerDocumentView,
        AdminApplicationView, AdminOwnerView, OwnerDecisionInput, DocumentReview, OwnerStatusInput,
        OwnerStatusView, OperationNotice, BecomeOwnerInput, BecomeOwnerView,
        crate::detail::DetailOverview, crate::detail::SectionPage
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
