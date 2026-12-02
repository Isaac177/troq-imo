use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::admin_view::{AdminOfferDetail, AdminOfferItem, AdminOffersSummary};
use super::extract;
use super::service_admin;
use super::types::{AdminOfferQuery, OfferActionView, OfferDecisionInput};

#[utoipa::path(
    get, path = "/api/admin/listings", operation_id = "admin_offers_list", tag = "announcements",
    params(AdminOfferQuery),
    responses((status = 200, body = Envelope<Page<AdminOfferItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<AdminOfferQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminOfferItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service_admin::queue(state.kernel(), &actor, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/listings/summary", operation_id = "admin_offers_summary", tag = "announcements",
    responses((status = 200, body = Envelope<AdminOffersSummary>), (status = 403, body = ErrorBody))
)]
pub async fn summary<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
) -> Result<Json<Envelope<AdminOffersSummary>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_admin::summary(state.kernel(), &actor).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/listings/{listingId}", operation_id = "admin_offers_get", tag = "announcements",
    params(("listingId" = String, Path)),
    responses((status = 200, body = Envelope<AdminOfferDetail>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn detail<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
) -> Result<Json<Envelope<AdminOfferDetail>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service_admin::detail(state.kernel(), &actor, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/listings/{listingId}/decide", operation_id = "admin_offers_decide", tag = "announcements",
    params(("listingId" = String, Path)), request_body = OfferDecisionInput,
    responses((status = 200, body = Envelope<OfferActionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn decide<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
    input: std::result::Result<Json<OfferDecisionInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferActionView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data =
        service_admin::decide(state.kernel(), &actor, &offer_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
