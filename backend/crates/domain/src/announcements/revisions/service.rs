use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, OFFERS_WRITE};
use serde_json::json;

use super::media_queries;
use super::queries;
use super::scope::{self, RevisionScope};
use super::view::{OfferRevisionSummaryView, OfferRevisionView};
use crate::announcements::events;
use crate::announcements::media_service;
use crate::announcements::messages::{
    OFFER_NOT_LIVE, OFFER_PROPERTY_FEATURES_INHERITED, OFFER_REVISION_NOT_FOUND, OFFER_REVISION_NOT_PENDING,
};
use crate::announcements::service_create::linked_property;
use crate::announcements::standalone_catalog;
use crate::announcements::owner_view::OfferOwnerRow;
use crate::announcements::proposal;
use crate::announcements::service_scope::{locked_offer, owned_offer};
use crate::announcements::types::{
    CreateOfferRevisionInput, UpdateOfferRevisionInput, LIVE, PENDING,
};

pub async fn to_view(
    kernel: &Kernel,
    row: super::view::OfferRevisionRow,
    offer: &OfferOwnerRow,
) -> Result<OfferRevisionView> {
    let rows = media_queries::list(kernel.db.pool(), &row.id).await?;
    let mut photos = Vec::with_capacity(rows.len());
    for media in rows {
        let url = media_service::presign(&kernel.storage, media.storage_key.as_deref()).await;
        photos.push(media.into_view(url));
    }
    Ok(row.into_view(offer.property_id.clone(), photos))
}

pub async fn list(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    page: PageRequest,
) -> Result<Page<OfferRevisionSummaryView>> {
    owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let (rows, total) = queries::list(kernel.db.pool(), offer_id, page).await?;
    let items = rows.into_iter().map(|row| row.into_summary()).collect();
    Ok(Page::new(items, total, page))
}

pub async fn detail(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
) -> Result<OfferRevisionView> {
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let row = queries::find(kernel.db.pool(), offer_id, revision_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_REVISION_NOT_FOUND))?;
    to_view(kernel, row, &offer).await
}

pub async fn create(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: CreateOfferRevisionInput,
) -> Result<OfferRevisionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    if offer.status != LIVE {
        return Err(Error::conflict(OFFER_NOT_LIVE).with_params(json!({ "status": offer.status })));
    }
    if let Some(expected) = input.expected_offer_version {
        if expected != offer.version {
            return Err(
                Error::conflict(crate::announcements::messages::OFFER_VERSION_CONFLICT)
                    .with_params(json!({ "expected": expected, "actual": offer.version })),
            );
        }
    }
    if let Some(existing) = queries::find_pending(pool, offer_id).await? {
        tx.rollback().await?;
        return to_view(kernel, existing, &offer).await;
    }
    let content = proposal::OfferContent::from_row(&offer);
    let revision_id = queries::insert(&mut tx, &offer, &content, actor.user_id().as_str()).await?;
    queries::copy_live_media(&mut tx, &revision_id, offer_id).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_created",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "revisionId": revision_id }),
        },
    )
    .await?;
    tx.commit().await?;
    let row = queries::find(pool, offer_id, &revision_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_REVISION_NOT_FOUND))?;
    to_view(kernel, row, &offer).await
}

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    input: UpdateOfferRevisionInput,
) -> Result<OfferRevisionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let offer_input = input.into_offer_input();
    let change = scope::parse_change(&offer_input)?;
    let expected_version = offer_input.expected_version;
    let patch = proposal::OfferPatch {
        title_en: offer_input.title_en,
        title_fr: offer_input.title_fr,
        description_en: offer_input.description_en,
        description_fr: offer_input.description_fr,
        price: offer_input.price,
        price_on_request: offer_input.price_on_request,
        area_sqm: offer_input.area_sqm,
        plot_area_sqm: offer_input.plot_area_sqm,
        bedrooms: offer_input.bedrooms,
        bathrooms: offer_input.bathrooms,
        rooms: offer_input.rooms,
        document_type: offer_input.document_type,
        clear_fields: offer_input.clear_fields,
    };
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    let revision = queries::lock(&mut tx, offer_id, revision_id).await?;
    if revision.status != PENDING {
        return Err(Error::conflict(OFFER_REVISION_NOT_PENDING)
            .with_params(json!({ "status": revision.status })));
    }
    if revision.version != expected_version {
        return Err(Error::conflict(
            crate::announcements::messages::OFFER_REVISION_VERSION_CONFLICT,
        )
        .with_params(json!({ "expected": expected_version, "actual": revision.version })));
    }
    let scope_before = RevisionScope::from_row(&revision);
    let scope_after = scope_before.clone().with_change(change);
    if offer.property_id.is_some() && scope_after.features != scope_before.features {
        return Err(Error::conflict(OFFER_PROPERTY_FEATURES_INHERITED));
    }
    if offer.property_id.is_none() {
        standalone_catalog::ensure_catalog(pool, &scope_after.features, &scope_after.offer_kind, true).await?;
    } else if scope_after.offer_kind != scope_before.offer_kind {
        if let Some(property_id) = offer.property_id.as_deref() {
            linked_property(pool, actor, owner_id, &scope_after.offer_kind, property_id, offer_id).await?;
        }
    }
    let current = proposal::OfferContent {
        title_en: revision.title_en.clone(),
        title_fr: revision.title_fr.clone(),
        description_en: revision.description_en.clone(),
        description_fr: revision.description_fr.clone(),
        price_cdf: revision.price_cdf,
        price_on_request: revision.price_on_request,
        area_sqm: revision.area_sqm,
        plot_area_sqm: revision.plot_area_sqm,
        bedrooms: revision.bedrooms,
        bathrooms: revision.bathrooms,
        rooms: revision.rooms,
        document_type: revision.document_type.clone(),
    };
    let content = proposal::apply(current, patch)?;
    queries::update_content(&mut tx, revision_id, revision.version, &content, &scope_after).await?;
    if queries::mark_submitted(&mut tx, revision_id).await? {
        let owner_user = events::owner_user(&mut tx, owner_id).await?;
        outbox::enqueue(
            &mut tx,
            actor.city,
            "offer",
            offer_id,
            "offer.revision_submitted",
            events::offer_data(
                offer_id,
                owner_id,
                owner_user,
                &offer.title_en,
                &offer.title_fr,
            ),
        )
        .await?;
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_updated",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "revisionId": revision_id, "fromVersion": revision.version }),
        },
    )
    .await?;
    tx.commit().await?;
    let row = queries::find(pool, offer_id, revision_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_REVISION_NOT_FOUND))?;
    to_view(kernel, row, &offer).await
}

pub async fn cancel(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    revision_id: &str,
    expected_version: i32,
) -> Result<OfferRevisionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    let revision = queries::lock(&mut tx, offer_id, revision_id).await?;
    if revision.status != PENDING {
        return Err(Error::conflict(OFFER_REVISION_NOT_PENDING)
            .with_params(json!({ "status": revision.status })));
    }
    if revision.version != expected_version {
        return Err(Error::conflict(
            crate::announcements::messages::OFFER_REVISION_VERSION_CONFLICT,
        )
        .with_params(json!({ "expected": expected_version, "actual": revision.version })));
    }
    queries::decide(
        &mut tx,
        revision_id,
        "CANCELLED",
        actor.user_id().as_str(),
        None,
        None,
    )
    .await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_cancelled",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "revisionId": revision_id }),
        },
    )
    .await?;
    tx.commit().await?;
    let row = queries::find(pool, offer_id, revision_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_REVISION_NOT_FOUND))?;
    to_view(kernel, row, &offer).await
}
