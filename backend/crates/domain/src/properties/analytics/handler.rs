use axum::extract::{Path, State};
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service;
use super::types::{AnalyticsQuery, AnalyticsView, OfferAnalyticsQuery, OwnerAnalyticsQuery, PlatformAnalyticsQuery};
use crate::properties::http::Params;

#[utoipa::path(
    get, path = "/api/owner/properties/{propertyId}/analytics", operation_id = "owner_property_analytics",
    params(("propertyId" = String, Path), AnalyticsQuery),
    responses((status = 200, body = Envelope<AnalyticsView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Path(property_id): Path<String>, Params(query): Params<AnalyticsQuery>,
) -> Result<Json<Envelope<AnalyticsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = service::for_property(state.kernel().db.pool(), &actor, &property_id, query).await?;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/analytics", operation_id = "owner_analytics",
    params(("ownerId" = String, Path), OwnerAnalyticsQuery),
    responses((status = 200, body = Envelope<AnalyticsView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn owner<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Path(owner_id): Path<String>, Params(query): Params<OwnerAnalyticsQuery>,
) -> Result<Json<Envelope<AnalyticsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = service::for_owner(state.kernel().db.pool(), &actor, &owner_id, query).await?;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/offers/{offerId}/analytics", operation_id = "owner_offer_analytics",
    params(("offerId" = String, Path), OfferAnalyticsQuery),
    responses((status = 200, body = Envelope<AnalyticsView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn offer<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Path(offer_id): Path<String>, Params(query): Params<OfferAnalyticsQuery>,
) -> Result<Json<Envelope<AnalyticsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = service::for_offer(state.kernel().db.pool(), &actor, &offer_id, query).await?;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/analytics", operation_id = "admin_analytics",
    params(PlatformAnalyticsQuery),
    responses((status = 200, body = Envelope<AnalyticsView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn platform<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId,
    Params(query): Params<PlatformAnalyticsQuery>,
) -> Result<Json<Envelope<AnalyticsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let result = service::for_platform(state.kernel().db.pool(), &actor, query).await?;
    Ok(Json(Envelope::ok(result, request_id)))
}
