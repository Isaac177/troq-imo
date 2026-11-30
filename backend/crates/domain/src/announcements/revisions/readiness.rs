use kernel::city::City;
use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::{Postgres, Transaction};

use super::media_queries;
use super::scope::RevisionScope;
use super::view::OfferRevisionRow;
use crate::announcements::messages::{
    OFFER_DESCRIPTION_REQUIRED, OFFER_INVALID_KIND, OFFER_OWNER_NOT_ACTIVE, OFFER_PHOTO_REQUIRED,
    OFFER_PRICE_ON_REQUEST_INVALID, OFFER_PRICE_REQUIRED, OFFER_PROPERTY_NOT_FOUND,
    OFFER_PROPERTY_TYPE_REQUIRED, OFFER_PROPERTY_UNAVAILABLE,
};
use crate::announcements::owner_view::OfferOwnerRow;
use crate::announcements::{kind_conflict, query_owner, readiness, validators};
use crate::properties::property_types::types::PropertyTypeFields;

pub async fn ensure_revision_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    revision: &OfferRevisionRow,
    city: City,
) -> Result<()> {
    validators::title("titleEn", &revision.title_en, true).map(|_| ())?;
    validators::title("titleFr", &revision.title_fr, true).map(|_| ())?;
    if revision.price_on_request {
        if revision.price_cdf.is_some() {
            return Err(Error::bad_request(OFFER_PRICE_ON_REQUEST_INVALID));
        }
    } else if revision.price_cdf.unwrap_or(0) <= 0 {
        return Err(Error::conflict(OFFER_PRICE_REQUIRED));
    }
    if revision.description_en.trim().is_empty() || revision.description_fr.trim().is_empty() {
        return Err(Error::conflict(OFFER_DESCRIPTION_REQUIRED));
    }
    let owner_active = query_owner::owner_state_tx(tx, &revision.owner_id)
        .await?
        .map(|(status, _)| status)
        .as_deref()
        == Some("ACTIVE");
    if !owner_active {
        return Err(Error::conflict(OFFER_OWNER_NOT_ACTIVE));
    }
    match offer.property_id.as_deref() {
        Some(property_id) => ensure_linked_revision_ready(tx, offer, revision, property_id, city).await,
        None => {
            let features = RevisionScope::from_row(revision).features;
            let fields = PropertyTypeFields {
                property_type: features.property_type.clone(),
                area_sqm: revision.area_sqm,
                plot_area_sqm: revision.plot_area_sqm,
                bedrooms: revision.bedrooms,
                bathrooms: revision.bathrooms,
                rooms: revision.rooms,
                document_type: revision.document_type.clone(),
                ..PropertyTypeFields::default()
            };
            let photo_ready = media_queries::ready_count(tx, &revision.id).await? > 0;
            readiness::ensure_standalone_ready(
                tx,
                &revision.offer_kind,
                fields,
                &features.neighborhood,
                photo_ready,
                city,
            )
            .await
        }
    }
}

async fn ensure_linked_revision_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer: &OfferOwnerRow,
    revision: &OfferRevisionRow,
    property_id: &str,
    city: City,
) -> Result<()> {
    let property = query_owner::property_tx(tx, property_id, city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != revision.owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    if matches!(property.status.as_str(), "SUSPENDED" | "ARCHIVED") {
        return Err(Error::conflict(OFFER_PROPERTY_UNAVAILABLE)
            .with_params(json!({ "status": property.status })));
    }
    let Some(property_type) = property.property_type.as_deref() else {
        return Err(Error::conflict(OFFER_PROPERTY_TYPE_REQUIRED)
            .with_params(json!({ "propertyId": property.id })));
    };
    if !query_owner::kind_allowed_for_type_tx(tx, property_type, &revision.offer_kind).await? {
        return Err(Error::conflict(OFFER_INVALID_KIND)
            .with_params(json!({ "kind": revision.offer_kind, "propertyType": property_type })));
    }
    let fields = PropertyTypeFields {
        property_type: Some(property_type.to_string()),
        area_sqm: revision.area_sqm.or(property.area_sqm),
        plot_area_sqm: revision.plot_area_sqm.or(property.plot_area_sqm),
        bedrooms: revision.bedrooms.or(property.bedrooms),
        bathrooms: revision.bathrooms.or(property.bathrooms),
        rooms: revision.rooms.or(property.rooms),
        document_type: revision.document_type.clone().or(property.document_type.clone()),
        ..PropertyTypeFields::default()
    };
    crate::properties::property_types::service::ensure_declared_on(&mut **tx, &fields).await?;
    if !query_owner::kind_enabled_tx(tx, city, &revision.offer_kind).await? {
        return Err(
            Error::conflict(OFFER_INVALID_KIND).with_params(json!({ "kind": revision.offer_kind }))
        );
    }
    if media_queries::ready_count(tx, &revision.id).await? == 0 {
        return Err(Error::conflict(OFFER_PHOTO_REQUIRED));
    }
    kind_conflict::ensure_exclusive(tx, property_id, &revision.offer_kind, &offer.id).await?;
    Ok(())
}
