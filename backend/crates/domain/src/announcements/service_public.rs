use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};

use super::media_service;
use super::messages::OFFER_NOT_FOUND;
use super::public_view::{OfferPhotoView, PublicOfferDetail, PublicOfferItem};
use super::contact_mask::mask_number;
use super::facets::FilterSet;
use super::query_public;
use super::types::PublicOfferQuery;

pub async fn list(
    kernel: &Kernel,
    city: City,
    query: PublicOfferQuery,
    page: PageRequest,
) -> Result<Page<PublicOfferItem>> {
    let filters = FilterSet::parse(kernel.db.pool(), &query).await?;
    let (rows, total) = query_public::list(kernel.db.pool(), city, &filters, page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut covers = media_service::cover_urls(kernel, city, &ids).await;
    let mut items = Vec::with_capacity(rows.len());
    for row in rows {
        let cover = covers.remove(&row.id);
        let codes: Vec<String> = serde_json::from_value(row.amenities.clone()).unwrap_or_default();
        let details = query_public::amenities(kernel.db.pool(), &codes).await?;
        items.push(row.into_item(cover, details));
    }
    Ok(Page::new(items, total, page))
}

pub async fn detail(kernel: &Kernel, city: City, offer_id: &str) -> Result<PublicOfferDetail> {
    let row = query_public::detail(kernel.db.pool(), city, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    let photos = query_public::photos(kernel.db.pool(), offer_id).await?;
    let mut views = Vec::with_capacity(photos.len());
    for photo in photos {
        match media_service::presign(&kernel.storage, Some(&photo.storage_key)).await {
            Some(url) => views.push(OfferPhotoView {
                id: photo.id,
                position: photo.position,
                is_cover: photo.is_cover,
                alt_en: photo.alt_en,
                alt_fr: photo.alt_fr,
                url,
            }),
            None => tracing::warn!(offer_id, photo_id = %photo.id, "offer photo unavailable"),
        }
    }
    let codes: Vec<String> = serde_json::from_value(row.amenities.clone()).unwrap_or_default();
    let amenities = query_public::amenities(kernel.db.pool(), &codes).await?;
    let mut detail = row.into_detail(views, amenities);
    detail.contact_mask = query_public::owner_whatsapp(kernel.db.pool(), offer_id)
        .await?
        .and_then(|number| mask_number(&number));
    Ok(detail)
}
