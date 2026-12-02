use axum::extract::rejection::QueryRejection;
use axum::extract::{Json, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::service_guest;
use super::types::{AdminApplicationItem, AdminApplicationQuery};

#[utoipa::path(
    get, path = "/api/admin/applications", operation_id = "admin_application_list", tag = "applications",
    params(AdminApplicationQuery),
    responses((status = 200, body = Envelope<Page<AdminApplicationItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<AdminApplicationQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminApplicationItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_guest::admin_list(state.kernel(), &actor, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
