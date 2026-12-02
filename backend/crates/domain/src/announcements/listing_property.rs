use kernel::auth::Actor;
use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::PgPool;

use super::kind_conflict::{self, KindConflict};
use super::listing_content::exclusivity_kind;
use super::messages::{OFFER_KIND_CONFLICT, OFFER_PROPERTY_NOT_FOUND, OFFER_PROPERTY_UNAVAILABLE};
use super::query_owner;

pub fn property_error(status: &str) -> Option<Error> {
    if matches!(status, "SUSPENDED" | "ARCHIVED") {
        Some(Error::conflict(OFFER_PROPERTY_UNAVAILABLE).with_params(json!({ "status": status })))
    } else {
        None
    }
}

pub async fn linked_property(
    pool: &PgPool,
    actor: &Actor,
    owner_id: &str,
    listing_type: Option<&str>,
    property_id: &str,
    exclude_listing_id: &str,
) -> Result<String> {
    let property = query_owner::property(pool, property_id, actor.city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    if let Some(error) = property_error(&property.status) {
        return Err(error);
    }
    let Some(kind) = exclusivity_kind(listing_type) else {
        return Ok(property.id);
    };
    if let Some(KindConflict { offer_id, offer_kind, status }) =
        kind_conflict::early_check(pool, &property.id, kind, exclude_listing_id).await?
    {
        return Err(Error::conflict(OFFER_KIND_CONFLICT).with_params(json!({
            "offerKind": kind,
            "blockingOfferId": offer_id,
            "blockingOfferKind": offer_kind,
            "blockingOfferStatus": status,
        })));
    }
    Ok(property.id)
}
