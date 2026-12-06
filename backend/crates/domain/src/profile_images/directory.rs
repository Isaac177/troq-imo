use std::collections::HashMap;

use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::permissions::names::{
    OFFERS_MODERATE, OWNERS_REVIEW_APPLICATIONS, PLANS_APPROVE, PROPERTIES_MODERATE, USERS_MANAGE,
};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

use super::batch::{owner_logos, user_avatars};

const MAX_IDS: usize = 100;
const STAFF_PERMISSIONS: [&str; 5] = [OWNERS_REVIEW_APPLICATIONS, USERS_MANAGE, PROPERTIES_MODERATE, OFFERS_MODERATE, PLANS_APPROVE];

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct DirectoryQuery {
    pub owner_ids: Option<String>,
    pub user_ids: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DirectoryView {
    pub owners: HashMap<String, String>,
    pub users: HashMap<String, String>,
}

fn ids(value: Option<&str>) -> Vec<String> {
    let mut list: Vec<String> = value
        .unwrap_or_default()
        .split(',')
        .map(str::trim)
        .filter(|item| !item.is_empty() && item.len() <= 80)
        .map(str::to_owned)
        .collect();
    list.sort();
    list.dedup();
    list.truncate(MAX_IDS);
    list
}

#[utoipa::path(
    get, path = "/api/admin/profile-images", operation_id = "admin_profile_images_directory", tag = "profile",
    params(DirectoryQuery),
    responses((status = 200, body = Envelope<DirectoryView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn directory<S>(
    State(state): State<S>, actor: Actor, RequestId(id): RequestId,
    input: std::result::Result<Query<DirectoryQuery>, QueryRejection>,
) -> Result<Json<Envelope<DirectoryView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    if !STAFF_PERMISSIONS.iter().any(|permission| actor.require_platform(permission).is_ok()) {
        return Err(Error::permission_missing(OWNERS_REVIEW_APPLICATIONS));
    }
    let owners = owner_logos(state.kernel(), &ids(query.owner_ids.as_deref())).await;
    let users = user_avatars(state.kernel(), &ids(query.user_ids.as_deref())).await;
    Ok(Json(Envelope::ok(DirectoryView { owners, users }, id)))
}
