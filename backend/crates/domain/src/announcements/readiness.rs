use kernel::city::City;
use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::{Postgres, Transaction};

use super::messages::{
    OFFER_DESCRIPTION_REQUIRED, OFFER_INVALID_KIND, OFFER_OWNER_NOT_ACTIVE, OFFER_PHOTO_REQUIRED, OFFER_PRICE_REQUIRED,
    OFFER_PROPERTY_NOT_FOUND, OFFER_PROPERTY_TYPE_REQUIRED, OFFER_PROPERTY_UNAVAILABLE,
};
use super::owner_view::OfferOwnerRow;
use super::query_owner;
use super::validators;
use crate::properties::property_types::types::PropertyTypeFields;

pub fn property_error(status: &str) -> Option<Error> {
    if matches!(status, "SUSPENDED" | "ARCHIVED") {
        Some(Error::conflict(OFFER_PROPERTY_UNAVAILABLE).with_params(json!({ "status": status })))
    } else {
        None
    }
}

pub async fn ensure_offer_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    city: City,
) -> Result<()> {
    validators::title("titleEn", &offer.title_en, true).map(|_| ())?;
    validators::title("titleFr", &offer.title_fr, true).map(|_| ())?;
    if offer.price_cdf <= 0 {
        return Err(Error::conflict(OFFER_PRICE_REQUIRED));
    }
    if offer.description_en.trim().is_empty() || offer.description_fr.trim().is_empty() {
        return Err(Error::conflict(OFFER_DESCRIPTION_REQUIRED));
    }
    let owner_active = query_owner::owner_state_tx(tx, &offer.owner_id)
        .await?
        .map(|(status, _)| status)
        .as_deref()
        == Some("ACTIVE");
    if !owner_active {
        return Err(Error::conflict(OFFER_OWNER_NOT_ACTIVE));
    }
    let property = query_owner::property_tx(tx, &offer.property_id, city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != offer.owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    if let Some(error) = property_error(&property.status) {
        return Err(error);
    }
    let Some(property_type) = property.property_type.as_deref() else {
        return Err(Error::conflict(OFFER_PROPERTY_TYPE_REQUIRED)
            .with_params(json!({ "propertyId": property.id })));
    };
    if !query_owner::kind_allowed_for_type_tx(tx, property_type, &offer.offer_kind).await? {
        return Err(Error::conflict(OFFER_INVALID_KIND)
            .with_params(json!({ "kind": offer.offer_kind, "propertyType": property_type })));
    }
    let fields = PropertyTypeFields {
        property_type: Some(property_type.to_string()),
        area_sqm: offer.area_sqm,
        plot_area_sqm: offer.plot_area_sqm,
        bedrooms: offer.bedrooms,
        bathrooms: offer.bathrooms,
        rooms: offer.rooms,
        document_type: offer.document_type.clone(),
    };
    crate::properties::property_types::service::ensure_declared_on(&mut **tx, &fields).await?;
    if !query_owner::kind_enabled_tx(tx, city, &offer.offer_kind).await? {
        return Err(Error::conflict(OFFER_INVALID_KIND).with_params(json!({ "kind": offer.offer_kind })));
    }
    if !query_owner::has_ready_photo(tx, &offer.id).await? {
        return Err(Error::conflict(OFFER_PHOTO_REQUIRED));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn suspended_and_archived_properties_are_unavailable() {
        assert!(property_error("SUSPENDED").is_some());
        assert!(property_error("ARCHIVED").is_some());
        assert!(property_error("PUBLISHED").is_none());
    }
}
