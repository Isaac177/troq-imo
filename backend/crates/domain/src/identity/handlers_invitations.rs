use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::paging::PageRequest;
use kernel::{KernelState, Page};

use super::accept_invitation::accept_invitation;
use super::api_types::MessageResponse;
use super::invitation_inbox::list_my_invitations;
use super::invitations::{
    create_invitation, list_invitations, revoke_invitation,
    CreateInvitation, InvitationView, MyInvitationView,
};

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn query(input: std::result::Result<Query<PageRequest>, QueryRejection>) -> Result<PageRequest> {
    input.map(|Query(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/invitations", operation_id = "owner_invitation_create",
    params(("ownerId" = String, Path)), request_body = CreateInvitation,
    responses((status = 200, body = Envelope<InvitationView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(owner_id): Path<String>, input: std::result::Result<Json<CreateInvitation>, JsonRejection>,
) -> Result<Json<Envelope<InvitationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let invitation = create_invitation(state.kernel().db.pool(), &actor, &owner_id, body(input)?).await?;
    Ok(Json(Envelope::ok(invitation, id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/invitations", operation_id = "owner_invitations_list",
    params(("ownerId" = String, Path), ("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query)),
    responses((status = 200, body = Envelope<Page<InvitationView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(owner_id): Path<String>, input: std::result::Result<Query<PageRequest>, QueryRejection>,
) -> Result<Json<Envelope<Page<InvitationView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = list_invitations(state.kernel().db.pool(), &actor, &owner_id, query(input)?).await?;
    Ok(Json(Envelope::ok(page, id)))
}

#[utoipa::path(
    delete, path = "/api/owner/owners/{ownerId}/invitations/{invitationId}", operation_id = "owner_invitation_revoke",
    params(("ownerId" = String, Path), ("invitationId" = String, Path)),
    responses((status = 200, body = Envelope<MessageResponse>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn revoke<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((owner_id, invitation_id)): Path<(String, String)>,
) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    revoke_invitation(state.kernel().db.pool(), &actor, &owner_id, &invitation_id).await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "owner.invitation.revoked".into() }, id)))
}

#[utoipa::path(
    get, path = "/api/guest/invitations", operation_id = "guest_invitations_list",
    params(("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query)),
    responses((status = 200, body = Envelope<Page<MyInvitationView>>), (status = 401, body = ErrorBody))
)]
pub async fn mine<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Query<PageRequest>, QueryRejection>,
) -> Result<Json<Envelope<Page<MyInvitationView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = list_my_invitations(state.kernel().db.pool(), &actor, query(input)?).await?;
    Ok(Json(Envelope::ok(page, id)))
}

#[utoipa::path(
    post, path = "/api/guest/invitations/{invitationId}/accept", operation_id = "guest_invitation_accept",
    params(("invitationId" = String, Path)),
    responses((status = 200, body = Envelope<InvitationView>), (status = 401, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn accept<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(invitation_id): Path<String>,
) -> Result<Json<Envelope<InvitationView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let invitation = accept_invitation(state.kernel().db.pool(), &actor, &invitation_id).await?;
    Ok(Json(Envelope::ok(invitation, id)))
}
