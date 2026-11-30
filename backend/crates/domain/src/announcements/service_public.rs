use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::media_service;
use super::messages::{OFFER_NOT_FOUND, OFFER_PROPERTY_TYPE_UNKNOWN};
use super::public_view::{OfferPhotoView, PublicOfferDetail, PublicOfferItem};
use super::query_public::{self, PublicFilters};
use super::types::PublicOfferQuery;
use super::validators::{self, measure, optional_kind, price, sort};

async fn filters(pool: &PgPool, query: PublicOfferQuery) -> Result<PublicFilters> {
    let mut query = query;
    optional_kind(query.offer_kind.as_deref()).map(|_| ())?;
    if let Some(code) = validators::clean_search(query.property_type.as_deref()) {
        if !query_public::property_type_active(pool, code).await? {
            return Err(Error::bad_request(OFFER_PROPERTY_TYPE_UNKNOWN)
                .with_params(serde_json::json!({ "propertyType": code })));
        }
        query.property_type = Some(code.to_string());
    } else {
        query.property_type = None;
    }
    query.document_type = validators::document_type(query.document_type.as_deref())?;
    let min_price = query.min_price.as_deref().map(price).transpose()?;
    let max_price = query.max_price.as_deref().map(price).transpose()?;
    if let (Some(min), Some(max)) = (min_price, max_price) {
        if min > max {
            return Err(Error::bad_request(super::messages::OFFER_INVALID_PRICE)
                .with_params(serde_json::json!({ "reason": "min_above_max" })));
        }
    }
    measure("areaMin", query.area_min).map(|_| ())?;
    measure("areaMax", query.area_max).map(|_| ())?;
    measure("plotAreaMin", query.plot_area_min).map(|_| ())?;
    let order = sort(query.sort.as_deref())?;
    Ok(PublicFilters {
        query,
        min_price,
        max_price,
        sort: order,
    })
}

pub async fn list(
    kernel: &Kernel,
    city: City,
    query: PublicOfferQuery,
    page: PageRequest,
) -> Result<Page<PublicOfferItem>> {
    let filters = filters(kernel.db.pool(), query).await?;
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
    Ok(row.into_detail(views, amenities))
}
