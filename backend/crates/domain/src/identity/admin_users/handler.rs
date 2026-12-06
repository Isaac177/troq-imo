use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::KernelState;

use super::service;
use super::types::*;

#[utoipa::path(
    get, path = "/api/admin/users", operation_id = "admin_users_list",
    params(AdminUserListQuery),
    responses((status = 200, body = Envelope<AdminUserList>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Query<AdminUserListQuery>, QueryRejection>) -> Result<Json<Envelope<AdminUserList>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    let mut result = service::list(state.kernel().db.pool(), &actor, query).await?;
    let user_ids: Vec<String> = result.items.iter().map(|item| item.id.clone()).collect();
    let avatars = crate::profile_images::user_avatars(state.kernel(), &user_ids).await;
    for item in &mut result.items {
        item.avatar_url = avatars.get(&item.id).cloned();
    }
    Ok(Json(Envelope::ok(result, id)))
}

#[utoipa::path(
    get, path = "/api/admin/users/{userId}", operation_id = "admin_users_get",
    params(("userId" = String, Path)),
    responses((status = 200, body = Envelope<AdminUserDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(user_id): Path<String>) -> Result<Json<Envelope<AdminUserDetail>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::detail(state.kernel().db.pool(), &actor, &user_id).await?, id)))
}

#[utoipa::path(
    put, path = "/api/admin/users/{userId}/platform-permissions", operation_id = "admin_users_set_platform_permissions",
    params(("userId" = String, Path)), request_body = SetPlatformPermissions,
    responses((status = 200, body = Envelope<AdminUserDetail>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn set_platform_permissions<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(user_id): Path<String>, input: std::result::Result<Json<SetPlatformPermissions>, JsonRejection>) -> Result<Json<Envelope<AdminUserDetail>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Json(body) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(service::set_platform_permissions(state.kernel().db.pool(), &actor, &user_id, body).await?, id)))
}
