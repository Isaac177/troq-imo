use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::paging::PageRequest;
use kernel::{KernelState, Page};

use super::api_types::MessageResponse;
use super::clear_override::clear_owner_override;
use super::manage_overrides::{set_owner_override, OwnerOverride, SetOwnerOverride};
use super::team::{list_members, remove_member, set_member_permissions, MemberView, SetMemberPermissions};
use super::property_grants::{list_property_grants, set_property_grants, PropertyGrantView, SetPropertyGrants};
use super::agreements::{self, OwnerAgreementView};
use super::transfers::{self, CreateTransfer, TransferView};
use crate::owners::{self, OwnerContact, OwnerMembership, UpdateOwnerContact};

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn query(input: std::result::Result<Query<PageRequest>, QueryRejection>) -> Result<PageRequest> {
    input.map(|Query(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

#[utoipa::path(
    get, path = "/api/owner/owners", operation_id = "owner_owners_list",
    params(("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query), ("x-city" = Option<String>, Header)),
    responses((status = 200, body = Envelope<Page<OwnerMembership>>), (status = 401, body = ErrorBody))
)]
pub async fn my_owners<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Query<PageRequest>, QueryRejection>,
) -> Result<Json<Envelope<Page<OwnerMembership>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let page = owners::list_my_owners(state.kernel().db.pool(), &actor.user, actor.city, query(input)?).await?;
    Ok(Json(Envelope::ok(page, id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/contact", operation_id = "owner_contact_get",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<OwnerContact>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get_contact<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>,
) -> Result<Json<Envelope<OwnerContact>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let contact = owners::get_contact(state.kernel().db.pool(), &actor, &owner_id).await?;
    Ok(Json(Envelope::ok(contact, id)))
}

#[utoipa::path(
    patch, path = "/api/owner/owners/{ownerId}/contact", operation_id = "owner_contact_update",
    params(("ownerId" = String, Path)), request_body = UpdateOwnerContact,
    responses((status = 200, body = Envelope<OwnerContact>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update_contact<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(owner_id): Path<String>, input: std::result::Result<Json<UpdateOwnerContact>, JsonRejection>,
) -> Result<Json<Envelope<OwnerContact>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let contact = owners::update_contact(state.kernel().db.pool(), &actor, &owner_id, body(input)?).await?;
    Ok(Json(Envelope::ok(contact, id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/property-grants", operation_id = "owner_property_grants_list",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<Vec<PropertyGrantView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list_property_access<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>,
) -> Result<Json<Envelope<Vec<PropertyGrantView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(list_property_grants(state.kernel().db.pool(), &actor, &owner_id).await?, id)))
}

#[utoipa::path(
    put, path = "/api/owner/owners/{ownerId}/members/{userId}/property-grants", operation_id = "owner_property_grants_set",
    params(("ownerId" = String, Path), ("userId" = String, Path)), request_body = SetPropertyGrants,
    responses((status = 200, body = Envelope<Vec<PropertyGrantView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_property_access<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((owner_id, user_id)): Path<(String, String)>, input: std::result::Result<Json<SetPropertyGrants>, JsonRejection>,
) -> Result<Json<Envelope<Vec<PropertyGrantView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(set_property_grants(state.kernel().db.pool(), &actor, &owner_id, &user_id, body(input)?).await?, id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/members", operation_id = "owner_members_list",
    params(("ownerId" = String, Path), ("page" = Option<u32>, Query), ("pageSize" = Option<u32>, Query)),
    responses((status = 200, body = Envelope<Page<MemberView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list_owner_members<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path(owner_id): Path<String>, input: std::result::Result<Query<PageRequest>, QueryRejection>,
) -> Result<Json<Envelope<Page<MemberView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let mut page = list_members(state.kernel().db.pool(), &actor, &owner_id, query(input)?).await?;
    let user_ids: Vec<String> = page.items.iter().map(|item| item.user_id.clone()).collect();
    let avatars = crate::profile_images::user_avatars(state.kernel(), &user_ids).await;
    for item in &mut page.items {
        item.avatar_url = avatars.get(&item.user_id).cloned();
    }
    Ok(Json(Envelope::ok(page, id)))
}

#[utoipa::path(
    put, path = "/api/owner/owners/{ownerId}/members/{userId}/permissions", operation_id = "owner_member_permissions_set",
    params(("ownerId" = String, Path), ("userId" = String, Path)), request_body = SetMemberPermissions,
    responses((status = 200, body = Envelope<MemberView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_permissions<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((owner_id, user_id)): Path<(String, String)>,
    input: std::result::Result<Json<SetMemberPermissions>, JsonRejection>,
) -> Result<Json<Envelope<MemberView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let member = set_member_permissions(state.kernel().db.pool(), &actor, &owner_id, &user_id, body(input)?).await?;
    Ok(Json(Envelope::ok(member, id)))
}

#[utoipa::path(
    delete, path = "/api/owner/owners/{ownerId}/members/{userId}", operation_id = "owner_member_remove",
    params(("ownerId" = String, Path), ("userId" = String, Path)),
    responses((status = 200, body = Envelope<MessageResponse>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn remove<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((owner_id, user_id)): Path<(String, String)>,
) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    remove_member(state.kernel().db.pool(), &actor, &owner_id, &user_id).await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "owner.member.removed".into() }, id)))
}

#[utoipa::path(
    put, path = "/api/owner/owners/{ownerId}/members/{userId}/overrides", operation_id = "owner_member_override_set",
    params(("ownerId" = String, Path), ("userId" = String, Path)), request_body = SetOwnerOverride,
    responses((status = 200, body = Envelope<OwnerOverride>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_override<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((owner_id, user_id)): Path<(String, String)>,
    input: std::result::Result<Json<SetOwnerOverride>, JsonRejection>,
) -> Result<Json<Envelope<OwnerOverride>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let value = set_owner_override(state.kernel().db.pool(), &actor, &owner_id, &user_id, body(input)?).await?;
    Ok(Json(Envelope::ok(value, id)))
}

#[utoipa::path(
    delete, path = "/api/owner/owners/{ownerId}/members/{userId}/overrides/{overrideId}", operation_id = "owner_member_override_clear",
    params(("ownerId" = String, Path), ("userId" = String, Path), ("overrideId" = String, Path)),
    responses((status = 200, body = Envelope<MessageResponse>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn clear_override<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    Path((owner_id, _user_id, override_id)): Path<(String, String, String)>,
) -> Result<Json<Envelope<MessageResponse>>>
where S: KernelState + Clone + Send + Sync + 'static {
    clear_owner_override(state.kernel().db.pool(), &actor, &owner_id, &override_id).await?;
    Ok(Json(Envelope::ok(MessageResponse { message: "owner.member.override_cleared".into() }, id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/agreement", operation_id = "owner_agreement_get",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<OwnerAgreementView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get_agreement<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>) -> Result<Json<Envelope<OwnerAgreementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(agreements::current_for_owner(state.kernel().db.pool(), &actor, &owner_id).await?, id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/agreement/{versionId}/accept", operation_id = "owner_agreement_accept",
    params(("ownerId" = String, Path), ("versionId" = String, Path)),
    responses((status = 200, body = Envelope<OwnerAgreementView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn accept_agreement<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path((owner_id, version_id)): Path<(String, String)>) -> Result<Json<Envelope<OwnerAgreementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(agreements::accept(state.kernel().db.pool(), &actor, &owner_id, &version_id).await?, id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/transfers", operation_id = "owner_transfers_list",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<Vec<TransferView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list_transfers<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>) -> Result<Json<Envelope<Vec<TransferView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(transfers::list(state.kernel().db.pool(), &actor, &owner_id).await?, id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/transfers", operation_id = "owner_transfers_create",
    params(("ownerId" = String, Path)), request_body = CreateTransfer,
    responses((status = 200, body = Envelope<TransferView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create_transfer<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>, input: std::result::Result<Json<CreateTransfer>, JsonRejection>) -> Result<Json<Envelope<TransferView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(transfers::create(state.kernel().db.pool(), &actor, &owner_id, body(input)?).await?, id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/transfers/{transferId}/accept", operation_id = "owner_transfers_accept",
    params(("ownerId" = String, Path), ("transferId" = String, Path)),
    responses((status = 200, body = Envelope<TransferView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn accept_transfer<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path((owner_id, transfer_id)): Path<(String, String)>) -> Result<Json<Envelope<TransferView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(transfers::accept(state.kernel().db.pool(), &actor, &owner_id, &transfer_id).await?, id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/transfers/{transferId}/cancel", operation_id = "owner_transfers_cancel",
    params(("ownerId" = String, Path), ("transferId" = String, Path)),
    responses((status = 200, body = Envelope<TransferView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn cancel_transfer<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path((owner_id, transfer_id)): Path<(String, String)>) -> Result<Json<Envelope<TransferView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(transfers::cancel(state.kernel().db.pool(), &actor, &owner_id, &transfer_id).await?, id)))
}
