use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::Json;
use kernel::auth::{Actor, RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::extract;

use super::owner_view::OfferWhatsappView;
use super::seller_service;
use super::seller_view::{FollowState, FollowingQuery, SellerProfile};

#[utoipa::path(
    get, path = "/api/public/sellers/{ownerId}", operation_id = "public_seller_get", tag = "announcements",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<SellerProfile>), (status = 404, body = ErrorBody))
)]
pub async fn profile<S>(
    State(state): State<S>,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
) -> Result<Json<Envelope<SellerProfile>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = seller_service::profile(state.kernel(), city, &owner_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/guest/sellers/{ownerId}/follow", operation_id = "guest_seller_follow_get", tag = "announcements",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<FollowState>), (status = 401, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn follow_get<S>(
    State(state): State<S>,
    actor: Actor,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
) -> Result<Json<Envelope<FollowState>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = seller_service::follow_state(state.kernel(), city, actor.user_id().as_str(), &owner_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/guest/sellers/{ownerId}/follow", operation_id = "guest_seller_follow", tag = "announcements",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<FollowState>), (status = 401, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn follow<S>(
    State(state): State<S>,
    actor: Actor,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
) -> Result<Json<Envelope<FollowState>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = seller_service::set_follow(state.kernel(), city, actor.user_id().as_str(), &owner_id, true).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    delete, path = "/api/guest/sellers/{ownerId}/follow", operation_id = "guest_seller_unfollow", tag = "announcements",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<FollowState>), (status = 401, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn unfollow<S>(
    State(state): State<S>,
    actor: Actor,
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
) -> Result<Json<Envelope<FollowState>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = seller_service::set_follow(state.kernel(), city, actor.user_id().as_str(), &owner_id, false).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/guest/sellers/{ownerId}/contact", operation_id = "guest_seller_contact", tag = "announcements",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<OfferWhatsappView>), (status = 401, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn contact<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(owner_id): Path<String>,
) -> Result<Json<Envelope<OfferWhatsappView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = seller_service::reveal_contact(state.kernel(), &actor, &owner_id).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    get, path = "/api/guest/sellers/following", operation_id = "guest_sellers_following", tag = "announcements",
    params(FollowingQuery),
    responses((status = 200, body = Envelope<Page<SellerProfile>>), (status = 401, body = ErrorBody))
)]
pub async fn following<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<FollowingQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<SellerProfile>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = seller_service::following(state.kernel(), actor.user_id().as_str(), page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
