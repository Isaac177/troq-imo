use kernel::city::City;
use kernel::error::{Error, Result};
use sqlx::{PgPool, Postgres, Transaction};

use super::kind_conflict;
use super::listing_content::exclusivity_kind;
use super::listing_property::property_error;
use super::listing_ready::{prepare, CheckContext, Prepared};
use super::listing_rows::{load_content, Target};
use super::messages::{OFFER_OWNER_NOT_ACTIVE, OFFER_PROPERTY_NOT_FOUND};
use super::owner_view::OfferOwnerRow;
use super::query_owner;

pub async fn ensure_offer_ready(
    pool: &PgPool,
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    city: City,
) -> Result<Prepared> {
    let owner_active = query_owner::owner_state_tx(tx, &offer.owner_id)
        .await?
        .map(|(status, _)| status)
        .as_deref()
        == Some("ACTIVE");
    if !owner_active {
        return Err(Error::conflict(OFFER_OWNER_NOT_ACTIVE));
    }
    let content = load_content(tx, Target::Listing, &offer.id).await?;
    let seller_type = query_owner::seller_type(tx, &offer.owner_id).await?;
    let photo_count = query_owner::ready_photo_count(tx, &offer.id).await?;
    let ctx = CheckContext { seller_type: &seller_type, photo_count, publishing: true };
    let prepared = prepare(pool, city, content, ctx).await?;
    if let Some(property_id) = offer.property_id.as_deref() {
        ensure_property(tx, offer, property_id, city, prepared.content.listing_type.as_deref()).await?;
    }
    Ok(prepared)
}

async fn ensure_property(
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    property_id: &str,
    city: City,
    listing_type: Option<&str>,
) -> Result<()> {
    let property = query_owner::property_tx(tx, property_id, city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != offer.owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    if let Some(error) = property_error(&property.status) {
        return Err(error);
    }
    if let Some(kind) = exclusivity_kind(listing_type) {
        kind_conflict::ensure_exclusive(tx, property_id, kind, &offer.id).await?;
    }
    Ok(())
}
