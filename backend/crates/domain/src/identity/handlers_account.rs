use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::KernelState;

use super::account_delete::{delete_account, DeleteAccountInput, DeletionView};
use super::account_view::{account_view, AccountView};

#[utoipa::path(
    get, path = "/api/guest/account", operation_id = "guest_account_get",
    responses((status = 200, body = Envelope<AccountView>), (status = 401, body = ErrorBody))
)]
pub async fn get<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId) -> Result<Json<Envelope<AccountView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let (mut view, key) = account_view(state.kernel().db.pool(), actor.user_id().as_str()).await?;
    view.avatar_url = crate::profile_images::url(&state.kernel().storage, key.as_deref()).await;
    Ok(Json(Envelope::ok(view, id)))
}

#[utoipa::path(
    post, path = "/api/guest/account/delete", operation_id = "guest_account_delete",
    request_body = DeleteAccountInput,
    responses((status = 200, body = Envelope<DeletionView>), (status = 400, body = ErrorBody), (status = 401, body = ErrorBody), (status = 409, body = ErrorBody), (status = 429, body = ErrorBody))
)]
pub async fn delete<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(id): RequestId,
    input: std::result::Result<Json<DeleteAccountInput>, JsonRejection>,
) -> Result<Json<Envelope<DeletionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Json(input) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    let view = delete_account(state.kernel().db.pool(), actor.user_id().as_str(), input).await?;
    Ok(Json(Envelope::ok(view, id)))
}
