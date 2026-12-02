mod access;
mod chat_link;
mod cv;
mod events;
mod extract;
mod handler_admin;
mod handler_guest;
mod handler_owner;
mod handler_resume;
mod jobs;
mod messages;
mod queries_apply;
mod queries_read;
mod resume;
mod rules;
mod service_apply;
mod service_guest;
mod service_owner;
mod service_status;
mod types;
mod validators;

use axum::extract::DefaultBodyLimit;
use axum::routing::{get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

pub use jobs::{anonymise_cvs, remind_stale};
pub use resume::{can_view_resume, record_resume_view, viewer_access};
pub use types::ResumeAccess;

const BODY_LIMIT: usize = 5 * 1024 * 1024;

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/listings/:listing_id/applications", post(handler_guest::apply::<S>))
        .route("/applications", get(handler_guest::list::<S>))
        .route("/applications/:application_id", get(handler_guest::get::<S>))
        .route("/applications/:application_id/withdraw", post(handler_guest::withdraw::<S>))
        .layer(DefaultBodyLimit::max(BODY_LIMIT))
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/owners/:owner_id/applications", get(handler_owner::list::<S>))
        .route("/owners/:owner_id/applications/:application_id", get(handler_owner::get::<S>))
        .route("/owners/:owner_id/applications/:application_id/status", post(handler_owner::status::<S>))
        .route("/owners/:owner_id/applications/:application_id/message", post(handler_owner::message::<S>))
        .route("/owners/:owner_id/applications/:application_id/cv", get(handler_owner::cv::<S>))
        .route(
            "/owners/:owner_id/resumes/:listing_id/sharing",
            get(handler_resume::sharing_get::<S>).put(handler_resume::sharing_put::<S>),
        )
        .route("/owners/:owner_id/resumes/:listing_id/views", get(handler_resume::views::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/applications", get(handler_admin::list::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        handler_guest::apply, handler_guest::list, handler_guest::get, handler_guest::withdraw,
        handler_owner::list, handler_owner::get, handler_owner::status, handler_owner::message, handler_owner::cv,
        handler_resume::sharing_get, handler_resume::sharing_put, handler_resume::views,
        handler_admin::list
    ),
    components(schemas(
        types::ApplyInput, types::CvInput, types::StatusInput, types::MessageInput, types::SharingInput,
        types::GuestApplicationItem, types::OwnerApplicationItem, types::AdminApplicationItem, types::StatusCount,
        types::OwnerApplicationList, types::ApplicationEventView, types::ApplicationRow, types::ResumeSummary,
        types::OwnerApplicationDetail, types::GuestApplicationDetail, types::ApplicationActionView, types::CvLink,
        types::SharingView, types::ResumeViewItem, types::ResumeAccess
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
