use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::RequestId;
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service_public;
use super::types::PublicOptionQuery;
use crate::catalog::schema::view::OptionView;
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/public/option-sets/{key}/options", operation_id = "public_option_set_options", tag = "catalog",
    params(("key" = String, Path), PublicOptionQuery),
    responses((status = 200, body = Envelope<Page<OptionView>>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(key): Path<String>,
    query: std::result::Result<Query<PublicOptionQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<OptionView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_public::list(state.kernel().db.pool(), &key, query, page, locale::accept(&headers)).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
