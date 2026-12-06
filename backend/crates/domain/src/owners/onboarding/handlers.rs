use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::paging::PageRequest;
use kernel::{KernelState, Page};

use super::admin::{self, DocumentReview};
use super::owner_admin;
use super::applications;
use super::documents;
use super::instant;
use super::types::{
    AddDocumentInput, AdminApplicationView, BecomeOwnerInput, BecomeOwnerView, AdminOwnerView, ApplicationFilter, ApplicationInput,
    ApplicationView, OwnerDecisionInput, OwnerDocumentView, OwnerStatusInput, OwnerStatusView, OperationNotice,
};

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn filter(input: std::result::Result<Query<ApplicationFilter>, QueryRejection>) -> Result<ApplicationFilter> {
    input.map(|Query(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn page(input: std::result::Result<Query<PageRequest>, QueryRejection>) -> Result<PageRequest> {
    input.map(|Query(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    get, path = "/api/owner/applications", operation_id = "owner_applications_mine",
    params(("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query)),
    responses((status = 200, body = Envelope<Page<ApplicationView>>), (status = 401, body = ErrorBody))
)]
pub async fn list_mine<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Query<PageRequest>, QueryRejection>,
) -> Result<Json<Envelope<Page<ApplicationView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = applications::list_mine(state.kernel().db.pool(), &actor, page(input)?).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/owner/applications", operation_id = "owner_application_save",
    request_body = ApplicationInput,
    responses((status = 200, body = Envelope<ApplicationView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn save<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Json<ApplicationInput>, JsonRejection>,
) -> Result<Json<Envelope<ApplicationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = applications::create_or_update_draft(state.kernel().db.pool(), &actor, body(input)?).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/owner/applications/{applicationId}/submit", operation_id = "owner_application_submit",
    params(("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<ApplicationView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn submit<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(application_id): Path<String>,
) -> Result<Json<Envelope<ApplicationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = applications::submit(state.kernel().db.pool(), &actor, &application_id).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/owner/applications/{applicationId}/withdraw", operation_id = "owner_application_withdraw",
    params(("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<ApplicationView>), (status = 409, body = ErrorBody))
)]
pub async fn withdraw<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(application_id): Path<String>,
) -> Result<Json<Envelope<ApplicationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = applications::withdraw(state.kernel().db.pool(), &actor, &application_id).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/owner/applications/{applicationId}/documents", operation_id = "owner_application_document_add",
    params(("applicationId" = String, Path)), request_body = AddDocumentInput,
    responses((status = 200, body = Envelope<OwnerDocumentView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn add_document<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(application_id): Path<String>, input: std::result::Result<Json<AddDocumentInput>, JsonRejection>,
) -> Result<Json<Envelope<OwnerDocumentView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = documents::add(state.kernel().db.pool(), &state.kernel().storage, &actor, &application_id, body(input)?).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    delete, path = "/api/owner/applications/{applicationId}/documents/{documentId}", operation_id = "owner_application_document_remove",
    params(("applicationId" = String, Path), ("documentId" = String, Path)),
    responses((status = 200, body = Envelope<OperationNotice>), (status = 404, body = ErrorBody))
)]
pub async fn remove_document<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((application_id, document_id)): Path<(String, String)>,
) -> Result<Json<Envelope<OperationNotice>>>
where S: KernelState + Clone + Send + Sync + 'static {
    documents::remove(state.kernel().db.pool(), &state.kernel().storage, &actor, &application_id, &document_id).await?;
    Ok(Json(Envelope::ok(OperationNotice { message: "owner.document.removed".into() }, id)))
}

#[utoipa::path(
    get, path = "/api/admin/owner-applications", operation_id = "admin_owner_applications_list",
    params(("status" = Option<String>, Query), ("search" = Option<String>, Query), ("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query)),
    responses((status = 200, body = Envelope<Page<AdminApplicationView>>), (status = 403, body = ErrorBody))
)]
pub async fn admin_list<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Query<ApplicationFilter>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminApplicationView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let mut result = admin::list_applications(state.kernel().db.pool(), &actor, filter(input)?).await?;
    let user_ids: Vec<String> = result.items.iter().map(|item| item.applicant_user_id.clone()).collect();
    let avatars = crate::profile_images::user_avatars(state.kernel(), &user_ids).await;
    for item in &mut result.items {
        item.applicant_avatar_url = avatars.get(&item.applicant_user_id).cloned();
    }
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    get, path = "/api/admin/owner-applications/{applicationId}", operation_id = "admin_owner_application_detail",
    params(("applicationId" = String, Path)),
    responses((status = 200, body = Envelope<ApplicationView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn admin_detail<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(application_id): Path<String>,
) -> Result<Json<Envelope<ApplicationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = admin::application_detail(state.kernel().db.pool(), &actor, &application_id).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/admin/owner-applications/{applicationId}/decision", operation_id = "admin_owner_application_decide",
    params(("applicationId" = String, Path)), request_body = OwnerDecisionInput,
    responses((status = 200, body = Envelope<ApplicationView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_decide<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(application_id): Path<String>, input: std::result::Result<Json<OwnerDecisionInput>, JsonRejection>,
) -> Result<Json<Envelope<ApplicationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = admin::decide(state.kernel().db.pool(), &actor, &application_id, body(input)?).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/admin/owner-applications/{applicationId}/documents/{documentId}/review", operation_id = "admin_owner_document_review",
    params(("applicationId" = String, Path), ("documentId" = String, Path)), request_body = DocumentReview,
    responses((status = 200, body = Envelope<OwnerDocumentView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn admin_review_document<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((application_id, document_id)): Path<(String, String)>,
    input: std::result::Result<Json<DocumentReview>, JsonRejection>,
) -> Result<Json<Envelope<OwnerDocumentView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = admin::review_document(state.kernel().db.pool(), &actor, &application_id, &document_id, body(input)?).await?;
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    get, path = "/api/admin/owners", operation_id = "admin_owners_list",
    params(("status" = Option<String>, Query), ("search" = Option<String>, Query), ("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query)),
    responses((status = 200, body = Envelope<Page<AdminOwnerView>>), (status = 403, body = ErrorBody))
)]
pub async fn admin_owners<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Query<ApplicationFilter>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminOwnerView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let mut result = owner_admin::list_owners(state.kernel().db.pool(), &actor, filter(input)?).await?;
    let owner_ids: Vec<String> = result.items.iter().map(|item| item.id.clone()).collect();
    let logos = crate::profile_images::owner_logos(state.kernel(), &owner_ids).await;
    for item in &mut result.items {
        item.logo_url = logos.get(&item.id).cloned();
    }
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    post, path = "/api/admin/owners/{ownerId}/status", operation_id = "admin_owner_status_change",
    params(("ownerId" = String, Path)), request_body = OwnerStatusInput,
    responses((status = 200, body = Envelope<OwnerStatusView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn admin_owner_status<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(owner_id): Path<String>, input: std::result::Result<Json<OwnerStatusInput>, JsonRejection>,
) -> Result<Json<Envelope<OwnerStatusView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let status = owner_admin::change_owner_status(state.kernel().db.pool(), &actor, &owner_id, body(input)?).await?;
    Ok(Json(Envelope::ok(OwnerStatusView { owner_id, status }, id)))
}

#[utoipa::path(
    post, path = "/api/guest/owner", operation_id = "guest_become_owner",
    request_body = BecomeOwnerInput,
    responses((status = 200, body = Envelope<BecomeOwnerView>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn become_owner<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Json<BecomeOwnerInput>, JsonRejection>,
) -> Result<Json<Envelope<BecomeOwnerView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = instant::become_owner(state.kernel().db.pool(), &actor, body(input)?).await?;
    Ok(Json(Envelope::ok(result, id)))
}
