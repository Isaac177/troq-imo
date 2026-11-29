use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::service_payment;
use super::service_plans;
use super::types::{
    CreateSubscriptionPlanInput, DecidePlanPaymentInput, PlanPaymentDecisionView, PaymentQuery, PlanPaymentView, PlanQuery, SubscriptionPlanView,
    UpdateSubscriptionPlanInput,
};

#[utoipa::path(
    get, path = "/api/admin/plans", operation_id = "admin_plans_list", tag = "plans",
    params(PlanQuery),
    responses((status = 200, body = Envelope<Page<SubscriptionPlanView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    input: std::result::Result<Query<PlanQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<SubscriptionPlanView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::query(input)?;
    let page = extract::paging(input.page, input.page_size)?;
    let data = service_plans::admin_list(state.kernel(), &actor, input, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/plans", operation_id = "admin_plans_create", tag = "plans",
    request_body = CreateSubscriptionPlanInput,
    responses((status = 200, body = Envelope<SubscriptionPlanView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    input: std::result::Result<Json<CreateSubscriptionPlanInput>, JsonRejection>,
) -> Result<Json<Envelope<SubscriptionPlanView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = service_plans::create(state.kernel(), &actor, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/admin/plans/{planId}", operation_id = "admin_plans_update", tag = "plans",
    params(("planId" = String, Path)), request_body = UpdateSubscriptionPlanInput,
    responses((status = 200, body = Envelope<SubscriptionPlanView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(plan_id): Path<String>,
    input: std::result::Result<Json<UpdateSubscriptionPlanInput>, JsonRejection>,
) -> Result<Json<Envelope<SubscriptionPlanView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = service_plans::update(state.kernel(), &actor, &plan_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/plan-payments", operation_id = "admin_plan_payments_list", tag = "plans",
    params(PaymentQuery),
    responses((status = 200, body = Envelope<Page<PlanPaymentView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn payments<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    input: std::result::Result<Query<PaymentQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<PlanPaymentView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::query(input)?;
    let page = extract::paging(input.page, input.page_size)?;
    let data = service_payment::admin_list(state.kernel(), &actor, input, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/plan-payments/{paymentId}/decide", operation_id = "admin_plan_payments_decide", tag = "plans",
    params(("paymentId" = String, Path)), request_body = DecidePlanPaymentInput,
    responses((status = 200, body = Envelope<PlanPaymentDecisionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn decide<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(payment_id): Path<String>,
    input: std::result::Result<Json<DecidePlanPaymentInput>, JsonRejection>,
) -> Result<Json<Envelope<PlanPaymentDecisionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = service_payment::decide(state.kernel(), &actor, &payment_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
