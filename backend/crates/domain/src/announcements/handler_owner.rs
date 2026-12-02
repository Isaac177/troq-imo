use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;
use super::kind_conflict::KindAvailability;
use super::owner_view::OfferOwnerView;
use super::readiness_check::OfferReadiness;
use super::service;
use super::types::{CreateOfferInput, KindAvailabilityQuery, OwnerOfferQuery, UpdateOfferInput};

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings", operation_id = "owner_offers_list", tag = "announcements",
    params(("ownerId" = String, Path), OwnerOfferQuery),
    responses((status = 200, body = Envelope<Page<OfferOwnerView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    query: std::result::Result<Query<OwnerOfferQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<OfferOwnerView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::owner_list(state.kernel(), &actor, &owner_id, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/owners/{ownerId}/listings", operation_id = "owner_offers_create", tag = "announcements",
    params(("ownerId" = String, Path)), request_body = CreateOfferInput,
    responses((status = 200, body = Envelope<OfferOwnerView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn create<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    input: std::result::Result<Json<CreateOfferInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferOwnerView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::create(state.kernel(), &actor, &owner_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}", operation_id = "owner_offers_get", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)),
    responses((status = 200, body = Envelope<OfferOwnerView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
) -> Result<Json<Envelope<OfferOwnerView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::owner_detail(state.kernel(), &actor, &owner_id, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/listings/{listingId}", operation_id = "owner_offer_get", tag = "announcements",
    params(("listingId" = String, Path)),
    responses((status = 200, body = Envelope<OfferOwnerView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get_by_offer<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(offer_id): Path<String>,
) -> Result<Json<Envelope<OfferOwnerView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::owner_detail_by_offer(state.kernel(), &actor, &offer_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[derive(Debug, serde::Deserialize, utoipa::IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct DraftsQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[utoipa::path(
    get, path = "/api/owner/post-drafts", operation_id = "owner_post_drafts", tag = "announcements",
    params(DraftsQuery),
    responses((status = 200, body = Envelope<Page<OfferOwnerView>>), (status = 403, body = ErrorBody))
)]
pub async fn drafts<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<DraftsQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<OfferOwnerView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = service::owner_drafts(state.kernel(), &actor, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    patch, path = "/api/owner/owners/{ownerId}/listings/{listingId}", operation_id = "owner_offers_update", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)), request_body = UpdateOfferInput,
    responses((status = 200, body = Envelope<OfferOwnerView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn update<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
    input: std::result::Result<Json<UpdateOfferInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferOwnerView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = service::update(
        state.kernel(),
        &actor,
        &owner_id,
        &offer_id,
        extract::body(input)?,
    )
    .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/{listingId}/readiness", operation_id = "owner_offers_readiness", tag = "announcements",
    params(("ownerId" = String, Path), ("listingId" = String, Path)),
    responses((status = 200, body = Envelope<OfferReadiness>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn readiness<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path((owner_id, offer_id)): Path<(String, String)>,
) -> Result<Json<Envelope<OfferReadiness>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data =
        super::readiness_check::offer_readiness(state.kernel(), &actor, &owner_id, &offer_id)
            .await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/listings/kind-availability", operation_id = "owner_offers_kind_availability", tag = "announcements",
    params(("ownerId" = String, Path), KindAvailabilityQuery),
    responses((status = 200, body = Envelope<Vec<KindAvailability>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn kind_availability<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
    query: std::result::Result<Query<KindAvailabilityQuery>, QueryRejection>,
) -> Result<Json<Envelope<Vec<KindAvailability>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let data =
        service::kind_availability(state.kernel(), &actor, &owner_id, &query.property_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
