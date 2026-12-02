use kernel::storage::Storage;

use super::media_urls::{pick_alt, resolve};
use super::media_view::OfferPhotoRow;
use super::public_view::OfferPhotoView;

pub async fn photo_view(storage: &Storage, row: OfferPhotoRow, lang: &str) -> Option<OfferPhotoView> {
    let resolved = resolve(storage, Some(&row.storage_key), &row.derivatives, row.width, row.height).await;
    let url = resolved.url?;
    Some(OfferPhotoView {
        alt: pick_alt(lang, &row.alt_en, &row.alt_fr),
        id: row.id,
        position: row.position,
        is_cover: row.is_cover,
        alt_en: row.alt_en,
        alt_fr: row.alt_fr,
        thumbnail_url: resolved.thumbnail_url.unwrap_or_else(|| url.clone()),
        card_url: resolved.card_url.unwrap_or_else(|| url.clone()),
        srcset: resolved.srcset,
        width: resolved.width,
        height: resolved.height,
        url,
    })
}

pub async fn photo_views(storage: &Storage, rows: Vec<OfferPhotoRow>, lang: &str) -> Vec<OfferPhotoView> {
    let mut views = Vec::with_capacity(rows.len());
    for row in rows {
        if let Some(view) = photo_view(storage, row, lang).await {
            views.push(view);
        }
    }
    views
}
