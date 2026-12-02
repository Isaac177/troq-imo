use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::extract;
use super::settings_service as service;
use super::settings_types::{SettingInput, SettingView};

#[utoipa::path(
    get, path = "/api/admin/moderation/settings", operation_id = "admin_moderation_settings", tag = "moderation",
    responses((status = 200, body = Envelope<Vec<SettingView>>), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
) -> Result<Json<Envelope<Vec<SettingView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::list(state.kernel(), &actor).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/moderation/settings/{key}", operation_id = "admin_moderation_setting_update", tag = "moderation",
    params(("key" = String, Path)), request_body = SettingInput,
    responses((status = 200, body = Envelope<SettingView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(key): Path<String>,
    body: std::result::Result<Json<SettingInput>, JsonRejection>,
) -> Result<Json<Envelope<SettingView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::update(state.kernel(), &actor, &key, extract::body(body)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
