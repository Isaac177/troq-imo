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
use super::messages::OFFER_NOT_FOUND;
use super::owner_view::OfferOwnerView;
use super::proposal;
use super::query_owner;
use super::service::with_cover;
use super::service_scope::{ensure_editable, ensure_version, locked_offer};
use super::types::{UpdateOfferInput, LIVE, PAUSED, PENDING};

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: UpdateOfferInput,
) -> Result<OfferOwnerView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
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
    sqlx::query(
        r#"UPDATE offers SET title_en = $2, title_fr = $3, description_en = $4, description_fr = $5,
           price_cdf = $6, price_on_request = $7,
           area_sqm = $8::float8, plot_area_sqm = $9::float8,
           bedrooms = $10::smallint, bathrooms = $11::smallint, rooms = $12::smallint, document_type = $13,
           status = CASE WHEN $14 THEN 'PENDING' ELSE status END,
           paused_at = CASE WHEN $14 THEN NULL ELSE paused_at END,
           moderation_reason_code = CASE WHEN $14 THEN NULL ELSE moderation_reason_code END,
           moderation_guidance = CASE WHEN $14 THEN NULL ELSE moderation_guidance END,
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
