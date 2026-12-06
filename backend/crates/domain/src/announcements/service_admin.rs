use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::OFFERS_MODERATE;
use serde_json::json;

use super::admin_view::{
    AdminKindSummary, AdminOfferDetail, AdminOfferItem, AdminOffersSummary, AdminStatusCount,
};
use super::events;
use super::media_public;
use super::media_service;
use super::messages::{OFFER_INVALID_STATUS, OFFER_LIVE_EXISTS, OFFER_NOT_FOUND};
use super::owner_view::OfferOwnerView;
use super::category_scope::ModerationScope;
use super::listing_content::exclusivity_kind;
use super::listing_rows::replace_index;
use super::query_admin;
use super::query_public;
use super::readiness;
use super::service_scope::{ensure_version, locked_admin_offer};
use super::types::{
    AdminOfferQuery, OfferActionView, OfferDecisionInput, CHANGES_REQUESTED, DRAFT, EXPIRED, LIVE,
    PAUSED, PENDING, REJECTED, REMOVED,
};
use super::validators::{self, Decision};

pub async fn queue(
    kernel: &Kernel,
    actor: &Actor,
    query: AdminOfferQuery,
    page: PageRequest,
) -> Result<Page<AdminOfferItem>> {
    let scope = ModerationScope::of(actor, OFFERS_MODERATE);
    if scope.is_empty() {
        return Err(Error::permission_missing(OFFERS_MODERATE));
    }
    validators::optional_status(query.status.as_deref()).map(|_| ())?;
    validators::optional_listing_type(query.listing_type.as_deref())?;
    let (rows, total) = query_admin::list(kernel.db.pool(), actor.city, &query, page, &scope).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut covers = media_service::cover_urls(kernel, actor.city, &ids).await;
    let owner_ids: Vec<String> = rows.iter().map(|row| row.owner_id.clone()).collect();
    let logos = crate::profile_images::owner_logos(kernel, &owner_ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let mut item = AdminOfferItem::from(row);
            item.cover_photo_url = covers.remove(&item.id);
            item.owner_logo_url = logos.get(&item.owner_id).cloned();
            item
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn detail(kernel: &Kernel, actor: &Actor, offer_id: &str) -> Result<AdminOfferDetail> {
    let offer =
        super::service_scope::admin_offer(kernel.db.pool(), actor, offer_id, OFFERS_MODERATE)
            .await?;
    let owner = query_admin::owner(kernel.db.pool(), &offer.owner_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    let photo_rows = query_public::photos(kernel.db.pool(), offer_id).await?;
    let photos = media_public::photo_views(&kernel.storage, photo_rows, "en").await;
    let mut offer_view: OfferOwnerView = offer.into_view();
    offer_view.cover_photo_url = photos
        .iter()
        .find(|photo| photo.is_cover)
        .map(|photo| photo.card_url.clone());
    Ok(AdminOfferDetail {
        offer: offer_view,
        owner,
        photos,
    })
}

fn kind_summary(kind: &str) -> AdminKindSummary {
    AdminKindSummary {
        listing_type: kind.to_string(),
        total: 0,
        live: 0,
        pending: 0,
        draft: 0,
        paused: 0,
        expired: 0,
        removed: 0,
        rejected: 0,
        changes_requested: 0,
    }
}

pub async fn summary(kernel: &Kernel, actor: &Actor) -> Result<AdminOffersSummary> {
    let scope = ModerationScope::of(actor, OFFERS_MODERATE);
    if scope.is_empty() {
        return Err(Error::permission_missing(OFFERS_MODERATE));
    }
    let (rows, reports_open) = query_admin::summary(kernel.db.pool(), actor.city, &scope).await?;
    let mut by_kind: Vec<AdminKindSummary> = Vec::new();
    let mut by_status: Vec<AdminStatusCount> = Vec::new();
    for (kind, status, count) in rows {
        let index = match by_kind.iter().position(|entry| entry.listing_type == kind) {
            Some(index) => index,
            None => {
                by_kind.push(kind_summary(&kind));
                by_kind.len() - 1
            }
        };
        let entry = &mut by_kind[index];
        entry.total += count;
        match status.as_str() {
            LIVE => entry.live += count,
            PENDING => entry.pending += count,
            DRAFT => entry.draft += count,
            PAUSED => entry.paused += count,
            EXPIRED => entry.expired += count,
            REMOVED => entry.removed += count,
            REJECTED => entry.rejected += count,
            CHANGES_REQUESTED => entry.changes_requested += count,
            _ => {}
        }
        match by_status.iter().position(|entry| entry.status == status) {
            Some(index) => by_status[index].total += count,
            None => by_status.push(AdminStatusCount {
                status,
                total: count,
            }),
        }
    }
    by_status.sort_by(|left, right| left.status.cmp(&right.status));
    Ok(AdminOffersSummary {
        by_listing_type: by_kind,
        by_status,
        reports_open,
    })
}

pub async fn decide(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
    input: OfferDecisionInput,
) -> Result<OfferActionView> {
    actor.ensure_writable()?;
    let decision = validators::decision(&input.decision)?;
    let reason = validators::reason_code(decision, input.reason_code.as_deref())?;
    let guidance = validators::guidance(input.guidance)?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_admin_offer(&mut tx, actor, offer_id).await?;
    ensure_version(offer.version, input.expected_version)?;
    if offer.status != PENDING {
        return Err(Error::conflict(OFFER_INVALID_STATUS)
            .with_params(json!({ "status": offer.status, "allowed": [PENDING] })));
    }
    if decision == Decision::Approve {
        let prepared = readiness::ensure_offer_ready(pool, &mut tx, &offer, actor.city).await?;
        if let (Some(property_id), Some(kind)) = (
            offer.property_id.as_deref(),
            exclusivity_kind(prepared.content.listing_type.as_deref()),
        ) {
            if super::query_owner::other_live(&mut tx, property_id, kind, offer_id).await? {
                return Err(Error::conflict(OFFER_LIVE_EXISTS));
            }
        }
        let updated = sqlx::query(
            "UPDATE listings SET status = $2, published_at = now(), expires_at = now() + make_interval(days => $3), reminder_sent_at = NULL, moderation_reason_code = NULL, moderation_guidance = NULL, version = version + 1, updated_at = now() WHERE id = $1",
        )
        .bind(offer_id)
        .bind(decision.status())
        .bind(prepared.schema.rules.expiry_days)
        .execute(&mut *tx)
        .await;
        if let Err(error) = updated {
            if super::sql::unique_violation(&error, super::sql::OFFER_LIVE_INDEX) {
                return Err(Error::conflict(OFFER_LIVE_EXISTS));
            }
            return Err(error.into());
        }
    } else {
        sqlx::query(
            "UPDATE listings SET status = $2, moderation_reason_code = $3, moderation_guidance = $4, version = version + 1, updated_at = now() WHERE id = $1",
        )
        .bind(offer_id)
        .bind(decision.status())
        .bind(reason)
        .bind(guidance.as_deref())
        .execute(&mut *tx)
        .await?;
    }
    replace_index(&mut tx, offer_id).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.decide",
            resource_type: "offer",
            resource_id: offer_id,
            reason,
            change: json!({ "from": offer.status, "to": decision.status(), "guidance": guidance }),
        },
    )
    .await?;
    let owner_user = events::owner_user(&mut tx, &offer.owner_id).await?;
    let mut base = events::offer_data(
        offer_id,
        &offer.owner_id,
        owner_user,
        &offer.title_en,
        &offer.title_fr,
    );
    if decision == Decision::Approve {
        super::seller_query::attach_followers(&mut tx, &offer.owner_id, &mut base).await?;
    }
    outbox::enqueue(
        &mut tx,
        actor.city,
        "offer",
        offer_id,
        decision.event(),
        events::decision_data(base, reason, guidance.as_deref()),
    )
    .await?;
    tx.commit().await?;
    Ok(OfferActionView {
        id: offer_id.to_string(),
        status: decision.status().to_string(),
        version: offer.version + 1,
    })
}
