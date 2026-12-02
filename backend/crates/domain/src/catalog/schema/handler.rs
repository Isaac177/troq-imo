use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::http::HeaderMap;
use axum::Json;
use kernel::auth::{Actor, RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::permissions::names::CATEGORIES_READ;

use super::load::{load_effective, load_unchecked};
use super::types_query::LangQuery;
use super::view::SchemaView;
use crate::catalog::{extract, locale};

#[utoipa::path(
    get, path = "/api/public/categories/{categoryId}/schema", operation_id = "public_category_schema", tag = "catalog",
    params(("categoryId" = String, Path), LangQuery),
    responses((status = 200, body = Envelope<SchemaView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn public<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(category_id): Path<String>,
    query: std::result::Result<Query<LangQuery>, QueryRejection>,
) -> Result<Json<Envelope<SchemaView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let lang = locale::from_headers(query.lang.as_deref(), &headers);
    let schema = load_effective(state.kernel().db.pool(), &category_id, city).await?;
    Ok(Json(Envelope::ok(SchemaView::from_schema(&schema, &lang), request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/categories/{categoryId}/schema", operation_id = "admin_category_schema", tag = "catalog",
    params(("categoryId" = String, Path), LangQuery),
    responses((status = 200, body = Envelope<SchemaView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn admin<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    headers: HeaderMap,
    Path(category_id): Path<String>,
    query: std::result::Result<Query<LangQuery>, QueryRejection>,
) -> Result<Json<Envelope<SchemaView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    actor.require_platform(CATEGORIES_READ)?;
    let query = extract::query(query)?;
    let lang = locale::from_headers(query.lang.as_deref(), &headers);
    let schema = load_unchecked(state.kernel().db.pool(), &category_id).await?;
    Ok(Json(Envelope::ok(SchemaView::from_schema(&schema, &lang), request_id)))
}
