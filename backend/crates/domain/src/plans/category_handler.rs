use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::category_service;
use super::category_types::{CategoryLimitQuery, CategoryLimitsSaved, CategoryUsageView, PlanCategoryLimitView, SetCategoryLimitsInput};
use super::extract;

#[utoipa::path(
    get, path = "/api/admin/plans/{planId}/category-limits", operation_id = "admin_plan_category_limits_list", tag = "plans",
    params(("planId" = String, Path), CategoryLimitQuery),
    responses((status = 200, body = Envelope<Page<PlanCategoryLimitView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(plan_id): Path<String>,
    input: std::result::Result<Query<CategoryLimitQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<PlanCategoryLimitView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::query(input)?;
    let page = extract::paging(input.page, input.page_size)?;
    let data = category_service::admin_list(state.kernel(), &actor, &plan_id, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/plans/{planId}/category-limits", operation_id = "admin_plan_category_limits_replace", tag = "plans",
    params(("planId" = String, Path)), request_body = SetCategoryLimitsInput,
    responses((status = 200, body = Envelope<CategoryLimitsSaved>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn replace<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(plan_id): Path<String>,
    input: std::result::Result<Json<SetCategoryLimitsInput>, JsonRejection>,
) -> Result<Json<Envelope<CategoryLimitsSaved>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = category_service::admin_replace(state.kernel(), &actor, &plan_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/plan/category-usage", operation_id = "owner_plan_category_usage", tag = "plans",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<CategoryUsageView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn usage<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>,
) -> Result<Json<Envelope<CategoryUsageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = category_service::usage_view(state.kernel(), &actor, &owner_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
