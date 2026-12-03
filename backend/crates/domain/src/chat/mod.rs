pub(crate) mod access;
mod handler_admin;
mod images;
mod viewing;
mod handler_safety;
mod safety_queries;
mod safety_service;
mod safety_types;
mod handler_guest;
mod handler_owner;
mod messages;
mod conversation_sql;
mod queries;
pub(crate) mod service;
mod support;
pub(crate) mod types;
mod validators;

use axum::extract::DefaultBodyLimit;
use axum::routing::{get, post};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

const IMAGE_BODY_LIMIT: usize = 4 * 1024 * 1024;

pub fn guest_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/chat/conversations", get(handler_guest::list::<S>).post(handler_guest::start::<S>))
        .route("/chat/unread", get(handler_guest::unread::<S>))
        .route("/chat/conversations/:conversation_id/messages", get(handler_guest::messages::<S>).post(handler_guest::send::<S>))
        .route("/chat/conversations/:conversation_id/read", post(handler_guest::read::<S>))
        .route("/chat/conversations/:conversation_id/block", post(handler_safety::guest_block::<S>))
        .route("/chat/conversations/:conversation_id/unblock", post(handler_safety::guest_unblock::<S>))
        .route("/chat/conversations/:conversation_id/report", post(handler_safety::guest_report::<S>))
        .layer(DefaultBodyLimit::max(IMAGE_BODY_LIMIT))
}

pub fn owner_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/chat/conversations", get(handler_owner::list::<S>).post(handler_owner::start::<S>))
        .route("/chat/unread", get(handler_owner::unread::<S>))
        .route("/chat/conversations/:conversation_id/messages", get(handler_owner::messages::<S>).post(handler_owner::send::<S>))
        .route("/chat/conversations/:conversation_id/read", post(handler_owner::read::<S>))
        .route("/chat/conversations/:conversation_id/block", post(handler_safety::owner_block::<S>))
        .route("/chat/conversations/:conversation_id/unblock", post(handler_safety::owner_unblock::<S>))
        .route("/chat/conversations/:conversation_id/report", post(handler_safety::owner_report::<S>))
        .layer(DefaultBodyLimit::max(IMAGE_BODY_LIMIT))
}

pub fn admin_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/chat/conversations", get(handler_admin::list::<S>).post(handler_admin::start::<S>))
        .route("/chat/unread", get(handler_admin::unread::<S>))
        .route("/chat/conversations/:conversation_id/messages", get(handler_admin::messages::<S>).post(handler_admin::send::<S>))
        .route("/chat/conversations/:conversation_id/read", post(handler_admin::read::<S>))
        .route("/chat/conversations/:conversation_id/status", post(handler_admin::status::<S>))
        .route("/chat/conversations/:conversation_id/assign", post(handler_admin::assign::<S>))
        .route("/chat/reports", get(handler_safety::admin_reports::<S>))
        .route("/chat/reports/:report_id", get(handler_safety::admin_report_detail::<S>))
        .route("/chat/reports/:report_id/resolve", post(handler_safety::admin_report_resolve::<S>))
        .layer(DefaultBodyLimit::max(IMAGE_BODY_LIMIT))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        handler_guest::list, handler_guest::unread, handler_guest::start, handler_guest::messages, handler_guest::send, handler_guest::read,
        handler_owner::list, handler_owner::unread, handler_owner::start, handler_owner::messages, handler_owner::send, handler_owner::read,
        handler_admin::list, handler_admin::unread, handler_admin::start, handler_admin::messages, handler_admin::send, handler_admin::read,
        handler_admin::status, handler_admin::assign,
        handler_safety::guest_block, handler_safety::guest_unblock, handler_safety::guest_report,
        handler_safety::owner_block, handler_safety::owner_unblock, handler_safety::owner_report,
        handler_safety::admin_reports, handler_safety::admin_report_detail, handler_safety::admin_report_resolve
    ),
    components(schemas(
        types::ChatConversationView, types::ChatMessageView, types::ConversationMessages, types::UnreadView, types::ReadView,
        types::StartConversation, types::SendMessage, types::SetStatus, types::AssignStaff,
        safety_types::ReportInput, safety_types::ResolveReport, safety_types::ChatReportView, safety_types::ChatReportDetail, safety_types::BlockView
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}

pub use viewing::can_view;
