use axum::extract::rejection::QueryRejection;
use axum::extract::{Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::{images, service_public};
use super::types::{CategoryNode, CategoryTreeQuery};
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/public/categories", operation_id = "public_categories_tree", tag = "catalog",
    params(CategoryTreeQuery),
    responses((status = 200, body = Envelope<Vec<CategoryNode>>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn tree<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    query: std::result::Result<Query<CategoryTreeQuery>, QueryRejection>,
) -> Result<Json<Envelope<Vec<CategoryNode>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let lang = locale::from_headers(query.lang.as_deref(), &headers);
    let mut data = service_public::tree(state.kernel().db.pool(), city, &lang, query.parent_id.as_deref()).await?;
    images::attach_nodes(state.kernel(), &mut data).await;
    Ok(Json(Envelope::ok(data, request_id)))
}
