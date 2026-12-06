use axum::extract::rejection::QueryRejection;
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::PageRequest;

use super::overview;
use crate::detail::{DetailOverview, SectionPage, SectionQuery};

#[utoipa::path(
    get, path = "/api/admin/owner-applications/{application_id}/overview", operation_id = "admin_owner_application_overview", tag = "owner-applications",
    params(("application_id" = String, Path)),
    responses((status = 200, body = Envelope<DetailOverview>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(id): Path<String>) -> Result<Json<Envelope<DetailOverview>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(overview::overview(state.kernel().db.pool(), &actor, &id).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/owner-applications/{application_id}/sections/{key}", operation_id = "admin_owner_application_section", tag = "owner-applications",
    params(("application_id" = String, Path), ("key" = String, Path), SectionQuery),
    responses((status = 200, body = Envelope<SectionPage>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn section<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path((id, key)): Path<(String, String)>, query: std::result::Result<Query<SectionQuery>, QueryRejection>) -> Result<Json<Envelope<SectionPage>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    let default = PageRequest::default();
    let page = PageRequest { page: query.page.unwrap_or(default.page), page_size: query.page_size.unwrap_or(default.page_size) };
    Ok(Json(Envelope::ok(overview::section(state.kernel().db.pool(), &actor, &id, &key, page).await?, request_id)))
}
