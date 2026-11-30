use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;
use sqlx::{Postgres, Transaction};

use super::events;
use super::features::{self, StandaloneFeatures};
use super::messages::{
    OFFER_NOT_EDITABLE, OFFER_NOT_FOUND, OFFER_PROPERTY_FEATURES_INHERITED, OFFER_STANDALONE_REVISION_UNSUPPORTED,
};
use super::offer_inputs::UpdateOfferInput;
use super::owner_view::OfferOwnerView;
use super::proposal;
use super::query_owner;
use super::service::with_cover;
use super::service_scope::{ensure_editable, ensure_version, locked_offer};
use super::standalone_catalog;
use super::standalone_queries;
use super::standalone_validators;
use super::service_create::linked_property;
use super::types::{DRAFT, LIVE, PAUSED, PENDING};
use super::validators;

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: UpdateOfferInput,
) -> Result<OfferOwnerView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let features_patch = standalone_validators::patch(&input)?;
    let new_kind = input
        .offer_kind
        .as_deref()
        .map(validators::kind)
        .transpose()?
        .map(str::to_string);
    let new_property = input
        .property_id
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string);
    let unlink = input.clear_fields.iter().any(|field| field == "propertyId");
    let patch = proposal::OfferPatch {
        title_en: input.title_en,
        title_fr: input.title_fr,
        description_en: input.description_en,
        description_fr: input.description_fr,
        price: input.price,
        price_on_request: input.price_on_request,
        area_sqm: input.area_sqm,
        plot_area_sqm: input.plot_area_sqm,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        rooms: input.rooms,
        document_type: input.document_type,
        clear_fields: input.clear_fields,
    };
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    if offer.status == LIVE {
        if !features_patch.is_empty() {
            let code = if offer.property_id.is_some() {
                OFFER_PROPERTY_FEATURES_INHERITED
            } else {
                OFFER_STANDALONE_REVISION_UNSUPPORTED
            };
            return Err(Error::conflict(code));
        }
        ensure_version(offer.version, input.expected_version)?;
        super::revisions::apply_live_patch(&mut tx, actor, &offer, patch).await?;
        tx.commit().await?;
        let live = query_owner::find_owned(pool, owner_id, offer_id)
            .await?
            .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
        return Ok(with_cover(kernel, live, actor.city).await);
    }
    ensure_editable(&offer)?;
    ensure_version(offer.version, input.expected_version)?;
    let moves_to_review = offer.status == PAUSED;
    let content = proposal::apply(proposal::OfferContent::from_row(&offer), patch)?;
    let rescoped = new_kind.is_some() || new_property.is_some() || unlink;
    if rescoped && offer.status != DRAFT {
        return Err(Error::conflict(OFFER_NOT_EDITABLE));
    }
    let kind = new_kind.clone().unwrap_or_else(|| offer.offer_kind.clone());
    let property_id = if unlink {
        None
    } else {
        new_property.clone().or_else(|| offer.property_id.clone())
    };
    if let Some(linked) = property_id.as_deref() {
        if new_kind.is_some() || new_property.is_some() {
            linked_property(pool, actor, owner_id, &kind, linked, offer_id).await?;
        }
    }
    let features = if property_id.is_none() {
        let current = standalone_queries::stored_features(&mut tx, offer_id).await?;
        let merged = features::merge(current, features_patch);
        standalone_catalog::ensure_catalog(pool, &merged, &kind, offer.status != DRAFT).await?;
        merged
    } else {
        if !features_patch.is_empty() {
            return Err(Error::conflict(OFFER_PROPERTY_FEATURES_INHERITED));
        }
        StandaloneFeatures::default()
    };
    sqlx::query(
        r#"UPDATE offers SET title_en = $2, title_fr = $3, description_en = $4, description_fr = $5,
           price_cdf = $6, price_on_request = $7,
           area_sqm = $8::float8, plot_area_sqm = $9::float8,
           bedrooms = $10::smallint, bathrooms = $11::smallint, rooms = $12::smallint, document_type = $13,
           status = CASE WHEN $14 THEN 'PENDING' ELSE status END,
           paused_at = CASE WHEN $14 THEN NULL ELSE paused_at END,
           moderation_reason_code = CASE WHEN $14 THEN NULL ELSE moderation_reason_code END,
           moderation_guidance = CASE WHEN $14 THEN NULL ELSE moderation_guidance END,
           property_type = $15, neighborhood = $16, address_line = $17,
           latitude = $18::float8, longitude = $19::float8, amenities = $20,
           house_rules_en = $21, house_rules_fr = $22, pets_policy = $23, smoking_policy = $24,
           property_id = $25, offer_kind = $26, price_period = $27,
           version = version + 1, updated_at = now() WHERE id = $1"#,
    )
    .bind(offer_id)
    .bind(&content.title_en)
    .bind(&content.title_fr)
    .bind(&content.description_en)
    .bind(&content.description_fr)
    .bind(content.price_cdf)
    .bind(content.price_on_request)
    .bind(content.area_sqm)
    .bind(content.plot_area_sqm)
    .bind(content.bedrooms)
    .bind(content.bathrooms)
    .bind(content.rooms)
    .bind(content.document_type.as_deref())
    .bind(moves_to_review)
    .bind(features.property_type.as_deref())
    .bind(&features.neighborhood)
    .bind(&features.address_line)
    .bind(features.latitude())
    .bind(features.longitude())
    .bind(features.amenities_json())
    .bind(&features.house_rules_en)
    .bind(&features.house_rules_fr)
    .bind(features.pets_policy.as_deref())
    .bind(features.smoking_policy.as_deref())
    .bind(property_id.as_deref())
    .bind(&kind)
    .bind(validators::period_for(&kind))
    .execute(&mut *tx)
    .await?;
    if moves_to_review {
        ensure_updated_ready(&mut tx, offer_id, actor.city).await?;
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.update",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({
                "fromVersion": offer.version,
                "fromStatus": offer.status,
                "toStatus": if moves_to_review { PENDING } else { offer.status.as_str() },
            }),
        },
    )
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    let event = if moves_to_review {
        "offer.submitted"
    } else {
        "offer.updated"
    };
    outbox::enqueue(
        &mut tx,
        actor.city,
        "offer",
        offer_id,
        event,
        events::offer_data(
            offer_id,
            owner_id,
            owner_user,
            &content.title_en,
            &content.title_fr,
        ),
    )
    .await?;
    tx.commit().await?;
    let offer = query_owner::find_owned(pool, owner_id, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

pub(super) async fn ensure_updated_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    city: City,
) -> Result<()> {
    let updated = query_owner::lock(tx, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    super::readiness::ensure_offer_ready(tx, &updated, city).await
}
