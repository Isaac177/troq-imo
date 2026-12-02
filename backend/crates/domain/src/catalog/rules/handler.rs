use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::service;
use super::types::{CreateRuleInput, RuleQuery, RuleView, UpdateRuleInput};
use crate::catalog::extract;

#[utoipa::path(
    get, path = "/api/admin/categories/{categoryId}/rules", operation_id = "admin_category_rules_list", tag = "catalog",
    params(("categoryId" = String, Path), RuleQuery),
    responses((status = 200, body = Envelope<Page<RuleView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(category_id): Path<String>,
    query: std::result::Result<Query<RuleQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<RuleView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::list(state.kernel().db.pool(), &actor, &category_id, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/categories/{categoryId}/rules", operation_id = "admin_category_rules_create", tag = "catalog",
    params(("categoryId" = String, Path)), request_body = CreateRuleInput,
    responses((status = 200, body = Envelope<RuleView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(category_id): Path<String>,
    body: std::result::Result<Json<CreateRuleInput>, JsonRejection>,
) -> Result<Json<Envelope<RuleView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::create(state.kernel().db.pool(), &actor, &category_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/category-rules/{ruleId}", operation_id = "admin_category_rules_update", tag = "catalog",
    params(("ruleId" = String, Path)), request_body = UpdateRuleInput,
    responses((status = 200, body = Envelope<RuleView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(rule_id): Path<String>,
    body: std::result::Result<Json<UpdateRuleInput>, JsonRejection>,
) -> Result<Json<Envelope<RuleView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let input = extract::body(body)?;
    let data = service::update(state.kernel().db.pool(), &actor, &rule_id, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/admin/category-rules/{ruleId}", operation_id = "admin_category_rules_delete", tag = "catalog",
    params(("ruleId" = String, Path)),
    responses((status = 200, body = Envelope<RuleView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn delete<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(rule_id): Path<String>,
) -> Result<Json<Envelope<RuleView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::delete(state.kernel().db.pool(), &actor, &rule_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
