use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use serde_json::json;

use super::media_queries;
use super::queries;
use super::readiness;
use super::view::OfferRevisionView;
use super::{service, OfferRevisionDecisionInput};
use crate::announcements::events;
use crate::announcements::messages::{OFFER_INVALID_STATUS, OFFER_REVISION_NOT_PENDING};
use crate::announcements::service_scope::{admin_offer, ensure_version, locked_admin_offer};
use crate::announcements::types::LIVE;
use crate::announcements::validators::{self, Decision};

pub async fn admin_detail(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
    revision_id: &str,
) -> Result<OfferRevisionView> {
    let offer = admin_offer(
        kernel.db.pool(),
        actor,
        offer_id,
        kernel::permissions::names::OFFERS_MODERATE,
    )
    .await?;
    let row = queries::find(kernel.db.pool(), offer_id, revision_id)
        .await?
        .ok_or_else(|| {
            Error::not_found(crate::announcements::messages::OFFER_REVISION_NOT_FOUND)
        })?;
    service::to_view(kernel, row, &offer).await
}

fn revision_event_data(
    offer_id: &str,
    owner_id: &str,
    owner_user: Option<String>,
    revision_id: &str,
    title_en: &str,
    title_fr: &str,
) -> serde_json::Value {
    let mut data = events::offer_data(offer_id, owner_id, owner_user, title_en, title_fr);
    if let Some(object) = data.as_object_mut() {
        object.insert("revisionId".to_string(), json!(revision_id));
    }
    data
}

async fn apply_content(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    offer_id: &str,
    revision: &super::view::OfferRevisionRow,
) -> Result<()> {
    sqlx::query(
        r#"UPDATE offers SET title_en = $2, title_fr = $3, description_en = $4, description_fr = $5,
           price_cdf = $6, price_on_request = $7, area_sqm = $8::float8, plot_area_sqm = $9::float8,
           bedrooms = $10::smallint, bathrooms = $11::smallint, rooms = $12::smallint, document_type = $13,
           offer_kind = $14, price_period = $15, property_type = $16, neighborhood = $17, address_line = $18,
           latitude = $19::float8, longitude = $20::float8, amenities = $21, house_rules_en = $22,
           house_rules_fr = $23, pets_policy = $24, smoking_policy = $25,
           version = version + 1, updated_at = now() WHERE id = $1"#,
    )
    .bind(offer_id)
    .bind(&revision.title_en)
    .bind(&revision.title_fr)
    .bind(&revision.description_en)
    .bind(&revision.description_fr)
    .bind(revision.price_cdf)
    .bind(revision.price_on_request)
    .bind(revision.area_sqm)
    .bind(revision.plot_area_sqm)
    .bind(revision.bedrooms)
    .bind(revision.bathrooms)
    .bind(revision.rooms)
    .bind(revision.document_type.as_deref())
    .bind(&revision.offer_kind)
    .bind(validators::period_for(&revision.offer_kind))
    .bind(revision.property_type.as_deref())
    .bind(&revision.neighborhood)
    .bind(&revision.address_line)
    .bind(revision.latitude)
    .bind(revision.longitude)
    .bind(&revision.amenities)
    .bind(&revision.house_rules_en)
    .bind(&revision.house_rules_fr)
    .bind(revision.pets_policy.as_deref())
    .bind(revision.smoking_policy.as_deref())
    .execute(&mut **tx)
    .await?;
    Ok(())
}

async fn replace_media(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    offer_id: &str,
    revision_id: &str,
) -> Result<()> {
    let rows = sqlx::query_as::<_, super::view::RevisionMediaRow>(
        r#"SELECT id, revision_id, live_media_id, position, is_cover, alt_en, alt_fr, file_name, mime_type,
                  size_bytes, status, source_property_media_id, storage_key
           FROM offer_revision_media WHERE revision_id = $1 ORDER BY position, id"#,
    )
    .bind(revision_id)
    .fetch_all(&mut **tx)
    .await?;
    sqlx::query("DELETE FROM offer_media WHERE offer_id = $1")
        .bind(offer_id)
        .execute(&mut **tx)
        .await?;
    for (index, row) in rows.iter().enumerate() {
        let id = row.live_media_id.clone().unwrap_or_else(|| row.id.clone());
        sqlx::query(
            r#"INSERT INTO offer_media (id, offer_id, position, is_cover, alt_en, alt_fr, file_name, mime_type,
               size_bytes, status, storage_key, source_property_media_id)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)"#,
        )
        .bind(id)
        .bind(offer_id)
        .bind((index + 1) as i32)
        .bind(row.is_cover)
        .bind(&row.alt_en)
        .bind(&row.alt_fr)
        .bind(&row.file_name)
        .bind(&row.mime_type)
        .bind(row.size_bytes)
        .bind(&row.status)
        .bind(row.storage_key.as_deref())
        .bind(row.source_property_media_id.as_deref())
        .execute(&mut **tx)
        .await?;
    }
    media_queries::clear_all(tx, revision_id).await?;
    Ok(())
}

pub async fn decide(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
    revision_id: &str,
    input: OfferRevisionDecisionInput,
) -> Result<OfferRevisionView> {
    actor.ensure_writable()?;
    let decision = validators::decision(&input.decision)?;
    let reason = validators::reason_code(decision, input.reason_code.as_deref())?;
    let guidance = validators::guidance(input.guidance)?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_admin_offer(&mut tx, actor, offer_id).await?;
    let revision = queries::lock(&mut tx, offer_id, revision_id).await?;
    if revision.status != "PENDING" {
        return Err(Error::conflict(OFFER_REVISION_NOT_PENDING)
            .with_params(json!({ "status": revision.status })));
    }
    if revision.submitted_at.is_none() {
        return Err(
            Error::conflict(OFFER_REVISION_NOT_PENDING).with_params(json!({ "status": "DRAFT" }))
        );
    }
    ensure_version(revision.version, input.expected_version)?;
    if offer.status != LIVE {
        return Err(Error::conflict(OFFER_INVALID_STATUS)
            .with_params(json!({ "status": offer.status, "allowed": [LIVE] })));
    }
    if decision == Decision::Approve {
        readiness::ensure_revision_ready(&mut tx, &offer, &revision, actor.city).await?;
        apply_content(&mut tx, offer_id, &revision).await?;
        replace_media(&mut tx, offer_id, revision_id).await?;
        queries::decide(
            &mut tx,
            revision_id,
            "APPROVED",
            actor.user_id().as_str(),
            None,
            None,
        )
        .await?;
    } else if decision == Decision::Reject {
        queries::decide(
            &mut tx,
            revision_id,
            "REJECTED",
            actor.user_id().as_str(),
            reason,
            guidance.as_deref(),
        )
        .await?;
    } else {
        return Err(
            Error::bad_request(crate::announcements::messages::OFFER_INVALID_DECISION)
                .with_params(json!({ "allowed": ["APPROVED", "REJECTED"] })),
        );
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.revision_decided",
        resource_type: "offer",
        resource_id: offer_id,
        reason,
        change: json!({ "revisionId": revision_id, "decision": decision.status(), "guidance": guidance }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, &offer.owner_id).await?;
    let base = revision_event_data(
        offer_id,
        &offer.owner_id,
        owner_user,
        revision_id,
        &revision.title_en,
        &revision.title_fr,
    );
    let event = if decision == Decision::Approve {
        "offer.revision_approved"
    } else {
        "offer.revision_rejected"
    };
    outbox::enqueue(
        &mut tx,
        actor.city,
        "offer",
        offer_id,
        event,
        events::decision_data(base, reason, guidance.as_deref()),
    )
    .await?;
    tx.commit().await?;
    let row = queries::find(pool, offer_id, revision_id)
        .await?
        .ok_or_else(|| {
            Error::not_found(crate::announcements::messages::OFFER_REVISION_NOT_FOUND)
        })?;
    service::to_view(kernel, row, &offer).await
}
