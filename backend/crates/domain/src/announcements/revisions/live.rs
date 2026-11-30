use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::Result;
use kernel::outbox;
use serde_json::json;

use super::queries;
use super::scope::RevisionScope;
use crate::announcements::events;
use crate::announcements::owner_view::OfferOwnerRow;
use crate::announcements::proposal;

pub async fn apply_live_patch(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    actor: &Actor,
    offer: &OfferOwnerRow,
    patch: proposal::OfferPatch,
) -> Result<String> {
    let existing = queries::find_pending_tx(tx, &offer.id).await?;
    let (revision_id, version) = match existing {
        Some(row) => (row.id, row.version),
        None => {
            let id = queries::insert(
                tx,
                offer,
                &proposal::OfferContent::from_row(offer),
                actor.user_id().as_str(),
            )
            .await?;
            queries::copy_live_media(tx, &id, &offer.id).await?;
            (id, 1)
        }
    };
    let (current, scope) = current_for(tx, &offer.id, &revision_id).await?;
    let content = proposal::apply(current, patch)?;
    queries::update_content(tx, &revision_id, version, &content, &scope).await?;
    audit::record(
        tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.revision_updated",
            resource_type: "offer",
            resource_id: &offer.id,
            reason: None,
            change: json!({ "revisionId": revision_id, "fromVersion": version }),
        },
    )
    .await?;
    if queries::mark_submitted(tx, &revision_id).await? {
        let owner_user = events::owner_user(tx, &offer.owner_id).await?;
        outbox::enqueue(
            tx,
            actor.city,
            "offer",
            &offer.id,
            "offer.revision_submitted",
            events::offer_data(
                &offer.id,
                &offer.owner_id,
                owner_user,
                &offer.title_en,
                &offer.title_fr,
            ),
        )
        .await?;
    }
    Ok(revision_id)
}

async fn current_for(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    offer_id: &str,
    revision_id: &str,
) -> Result<(proposal::OfferContent, RevisionScope)> {
    let row = queries::lock(tx, offer_id, revision_id).await?;
    let scope = RevisionScope::from_row(&row);
    let content = proposal::OfferContent {
        title_en: row.title_en,
        title_fr: row.title_fr,
        description_en: row.description_en,
        description_fr: row.description_fr,
        price_cdf: row.price_cdf,
        price_on_request: row.price_on_request,
        area_sqm: row.area_sqm,
        plot_area_sqm: row.plot_area_sqm,
        bedrooms: row.bedrooms,
        bathrooms: row.bathrooms,
        rooms: row.rooms,
        document_type: row.document_type,
    };
    Ok((content, scope))
}
