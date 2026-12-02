use std::collections::HashMap;

use kernel::error::Result;
use kernel::storage::Storage;
use sqlx::PgPool;

use super::types::ListingCard;
use super::{card_attributes, card_rows, covers};

pub async fn load(
    pool: &PgPool,
    storage: &Storage,
    ordered: &[(String, Option<f64>)],
    lang: &str,
) -> Result<Vec<ListingCard>> {
    let ids: Vec<String> = ordered.iter().map(|(id, _)| id.clone()).collect();
    let (rows, covers) = futures::try_join!(card_rows::fetch(pool, &ids, lang), covers::urls(pool, storage, &ids))?;
    let attributes = card_attributes::build(pool, &rows, lang).await?;
    let mut by_id: HashMap<String, (card_rows::CardRow, Vec<_>)> =
        rows.into_iter().zip(attributes).map(|(row, attrs)| (row.id.clone(), (row, attrs))).collect();
    let mut cards = Vec::with_capacity(ordered.len());
    for (id, distance) in ordered {
        let Some((row, card_attributes)) = by_id.remove(id) else { continue };
        cards.push(ListingCard {
            price: row.price(),
            cover_url: covers.get(id).cloned(),
            id: row.id,
            record_number: row.record_number,
            title: row.title,
            category_id: row.category_id,
            category_path: row.category_path,
            listing_type: row.listing_type,
            city_code: row.city_id,
            region_id: row.region_id,
            region_name: row.region_name,
            card_attributes,
            published_at: row.published_at,
            seller_badge: row.seller_badge,
            distance_km: distance.map(|meters| (meters / 100.0).round() / 10.0),
        });
    }
    Ok(cards)
}
