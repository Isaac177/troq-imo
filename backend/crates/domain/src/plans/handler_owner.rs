use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::service_owner;
use super::service_plans;
use super::types::{PlanPaymentActionInput, PaymentQuery, PlanPaymentRequestInput, PlanPaymentView, PlanQuery, SubscriptionPlanView, PlanQuotaView};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/plan", operation_id = "owner_plan_quota", tag = "plans",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<PlanQuotaView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn quota<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>,
) -> Result<Json<Envelope<PlanQuotaView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = service_owner::quota_view(state.kernel(), &actor, &owner_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/plans", operation_id = "owner_plans_list", tag = "plans",
    params(("ownerId" = String, Path), PlanQuery),
    responses((status = 200, body = Envelope<Page<SubscriptionPlanView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn plans<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>,
    input: std::result::Result<Query<PlanQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<SubscriptionPlanView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::query(input)?;
    let page = extract::paging(input.page, input.page_size)?;
    let data = service_plans::catalog(state.kernel(), &actor, &owner_id, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/plan-payments", operation_id = "owner_plan_payments_list", tag = "plans",
    params(("ownerId" = String, Path), PaymentQuery),
    responses((status = 200, body = Envelope<Page<PlanPaymentView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn payments<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>,
    input: std::result::Result<Query<PaymentQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<PlanPaymentView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::query(input)?;
    let page = extract::paging(input.page, input.page_size)?;
    let data = service_owner::list_payments(state.kernel(), &actor, &owner_id, input, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/plan-payments", operation_id = "owner_plan_payments_request", tag = "plans",
    params(("ownerId" = String, Path)), request_body = PlanPaymentRequestInput,
    responses((status = 200, body = Envelope<PlanPaymentView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn request<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(owner_id): Path<String>,
    input: std::result::Result<Json<PlanPaymentRequestInput>, JsonRejection>,
) -> Result<Json<Envelope<PlanPaymentView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = service_owner::request_payment(state.kernel(), &actor, &owner_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/plan-payments/{paymentId}/cancel", operation_id = "owner_plan_payments_cancel", tag = "plans",
    params(("ownerId" = String, Path), ("paymentId" = String, Path)), request_body = PlanPaymentActionInput,
    responses((status = 200, body = Envelope<PlanPaymentView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn cancel<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Path((owner_id, payment_id)): Path<(String, String)>,
    input: std::result::Result<Json<PlanPaymentActionInput>, JsonRejection>,
) -> Result<Json<Envelope<PlanPaymentView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let data = service_owner::cancel_payment(state.kernel(), &actor, &owner_id, &payment_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
