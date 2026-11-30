use kernel::city::City;
use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::{Postgres, Transaction};

use super::messages::{
    OFFER_DESCRIPTION_REQUIRED, OFFER_INVALID_KIND, OFFER_OWNER_NOT_ACTIVE, OFFER_PHOTO_REQUIRED,
    OFFER_POST_INCOMPLETE, OFFER_PRICE_REQUIRED, OFFER_PROPERTY_INCOMPLETE, OFFER_PROPERTY_NOT_FOUND,
    OFFER_PROPERTY_TYPE_REQUIRED, OFFER_PROPERTY_UNAVAILABLE,
};
use super::owner_view::OfferOwnerRow;
use super::query_owner;
use super::standalone_queries;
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
    if offer.price_on_request {
        if offer.price_cdf.is_some() {
            return Err(Error::bad_request(
                super::messages::OFFER_PRICE_ON_REQUEST_INVALID,
            ));
        }
    } else if offer.price_cdf.unwrap_or(0) <= 0 {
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
    match offer.property_id.as_deref() {
        Some(property_id) => ensure_linked_ready(tx, offer, property_id, city).await,
        None => {
            let features = standalone_queries::stored_features(tx, &offer.id).await?;
            let fields = PropertyTypeFields {
                property_type: features.property_type.clone(),
                area_sqm: offer.area_sqm,
                plot_area_sqm: offer.plot_area_sqm,
                bedrooms: offer.bedrooms,
                bathrooms: offer.bathrooms,
                rooms: offer.rooms,
                document_type: offer.document_type.clone(),
                ..PropertyTypeFields::default()
            };
            let photo_ready = query_owner::has_ready_photo(tx, &offer.id).await?;
            ensure_standalone_ready(
                tx,
                &offer.offer_kind,
                fields,
                &features.neighborhood,
                photo_ready,
                city,
            )
            .await
        }
    }
}

async fn ensure_linked_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    property_id: &str,
    city: City,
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
    super::kind_conflict::ensure_exclusive(tx, property_id, &offer.offer_kind, &offer.id).await?;
    let mut gaps: Vec<&str> = Vec::new();
    if property.neighborhood.trim().is_empty() {
        gaps.push("neighborhood");
    }
    if offer.area_sqm.or(property.area_sqm).is_none()
        && offer.plot_area_sqm.or(property.plot_area_sqm).is_none()
    {
        gaps.push("areaOrPlot");
    }
    if offer.offer_kind == "rent_long" {
        if offer.bedrooms.or(property.bedrooms).is_none()
            && offer.rooms.or(property.rooms).is_none()
        {
            gaps.push("rooms");
        }
        let has_rules = !property.house_rules_en.trim().is_empty()
            || !property.house_rules_fr.trim().is_empty()
            || property.pets_policy.is_some()
            || property.smoking_policy.is_some();
        if !has_rules {
            gaps.push("houseRules");
        }
    }
    if !gaps.is_empty() {
        return Err(
            Error::conflict(OFFER_PROPERTY_INCOMPLETE).with_params(json!({ "missing": gaps }))
        );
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
        area_sqm: offer.area_sqm.or(property.area_sqm),
        plot_area_sqm: offer.plot_area_sqm.or(property.plot_area_sqm),
        bedrooms: offer.bedrooms.or(property.bedrooms),
        bathrooms: offer.bathrooms.or(property.bathrooms),
        rooms: offer.rooms.or(property.rooms),
        document_type: offer.document_type.clone().or(property.document_type.clone()),
        ..PropertyTypeFields::default()
    };
    crate::properties::property_types::service::ensure_declared_on(&mut **tx, &fields).await?;
    if !query_owner::kind_enabled_tx(tx, city, &offer.offer_kind).await? {
        return Err(
            Error::conflict(OFFER_INVALID_KIND).with_params(json!({ "kind": offer.offer_kind }))
        );
    }
    if !query_owner::has_ready_photo(tx, &offer.id).await? {
        return Err(Error::conflict(OFFER_PHOTO_REQUIRED));
    }
    Ok(())
}

pub async fn ensure_standalone_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer_kind: &str,
    fields: PropertyTypeFields,
    neighborhood: &str,
    photo_ready: bool,
    city: City,
) -> Result<()> {
    let mut gaps: Vec<&str> = Vec::new();
    if fields.property_type.is_none() {
        gaps.push("propertyType");
    }
    if neighborhood.trim().is_empty() {
        gaps.push("neighborhood");
    }
    if fields.area_sqm.is_none() && fields.plot_area_sqm.is_none() {
        gaps.push("areaOrPlot");
    }
    if offer_kind == "rent_long" && fields.bedrooms.is_none() && fields.rooms.is_none() {
        gaps.push("rooms");
    }
    if !gaps.is_empty() {
        return Err(Error::conflict(OFFER_POST_INCOMPLETE).with_params(json!({ "missing": gaps })));
    }
    let Some(property_type) = fields.property_type.clone() else {
        return Err(Error::conflict(OFFER_PROPERTY_TYPE_REQUIRED));
    };
    crate::properties::property_types::service::ensure_declared_on(&mut **tx, &fields).await?;
    if !query_owner::kind_allowed_for_type_tx(tx, &property_type, offer_kind).await? {
        return Err(Error::conflict(OFFER_INVALID_KIND)
            .with_params(json!({ "kind": offer_kind, "propertyType": property_type })));
    }
    if !query_owner::kind_enabled_tx(tx, city, offer_kind).await? {
        return Err(Error::conflict(OFFER_INVALID_KIND).with_params(json!({ "kind": offer_kind })));
    }
    if !photo_ready {
        return Err(Error::conflict(OFFER_PHOTO_REQUIRED));
    }
    Ok(())
}
