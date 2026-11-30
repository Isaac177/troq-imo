use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::OFFERS_READ;

use super::kind_conflict::{self, KindAvailability};
use super::media_service;
use super::messages::{OFFER_NOT_FOUND, OFFER_PROPERTY_NOT_FOUND};
use super::owner_view::{OfferOwnerRow, OfferOwnerView};
use super::query_drafts;
use super::query_owner;
use super::service_scope::{owned_offer, owner_access};
use super::types::{OwnerOfferQuery};
use super::validators;

pub async fn owner_list(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    query: OwnerOfferQuery,
    page: PageRequest,
) -> Result<Page<OfferOwnerView>> {
    validators::optional_status(query.status.as_deref()).map(|_| ())?;
    validators::optional_kind(query.offer_kind.as_deref()).map(|_| ())?;
    owner_access(kernel.db.pool(), actor, owner_id, OFFERS_READ).await?;
    let (rows, total) =
        query_owner::list(kernel.db.pool(), actor.city, owner_id, &query, page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut covers = media_service::cover_urls(kernel, actor.city, &ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let id = row.id.clone();
            let mut view = row.into_view();
            view.cover_photo_url = covers.remove(&id);
            view
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn owner_detail(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
) -> Result<OfferOwnerView> {
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

pub async fn owner_detail_by_offer(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
) -> Result<OfferOwnerView> {
    let pool = kernel.db.pool();
    let owner_id = query_owner::find(pool, offer_id)
        .await?
        .map(|offer| offer.owner_id)
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    let offer = owned_offer(pool, actor, &owner_id, offer_id, OFFERS_READ).await?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

pub async fn owner_drafts(
    kernel: &Kernel,
    actor: &Actor,
    page: PageRequest,
) -> Result<Page<OfferOwnerView>> {
    let owner_ids: Vec<String> = actor
        .owner_ids()
        .iter()
        .map(|id| id.as_str().to_string())
        .filter(|id| actor.require_scoped(OFFERS_READ, Some(id.as_str()), None).is_ok())
        .collect();
    let (rows, total) = query_drafts::list(kernel.db.pool(), actor.city, &owner_ids, page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut covers = media_service::cover_urls(kernel, actor.city, &ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let id = row.id.clone();
            let mut view = row.into_view();
            view.cover_photo_url = covers.remove(&id);
            view
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn kind_availability(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    property_id: &str,
) -> Result<Vec<kind_conflict::KindAvailability>> {
    let pool = kernel.db.pool();
    owner_access(pool, actor, owner_id, OFFERS_READ).await?;
    let property = query_owner::property(pool, property_id, actor.city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    kind_conflict::availability(
        pool,
        actor.city,
        owner_id,
        property_id,
        PageRequest::default(),
    )
    .await
}

pub(super) async fn with_cover(
    kernel: &Kernel,
    offer: OfferOwnerRow,
    city: City,
) -> OfferOwnerView {
    let mut view = offer.into_view();
    let ids = vec![view.id.clone()];
    let mut covers = media_service::cover_urls(kernel, city, &ids).await;
    view.cover_photo_url = covers.remove(&view.id);
    view
}

pub use super::service_create::create;
pub use super::service_update::update;
