use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::Result;
use kernel::outbox;
use serde_json::json;
use sqlx::PgPool;

use super::queries;
use crate::announcements::events;
use crate::announcements::listing_ready::{prepare, CheckContext};
use crate::announcements::listing_rows::{load_content, Target};
use crate::announcements::offer_inputs::UpdateOfferInput;
use crate::announcements::owner_view::OfferOwnerRow;
use crate::announcements::query_owner;

pub async fn patch_revision(
    pool: &PgPool,
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    actor: &Actor,
    offer: &OfferOwnerRow,
    revision_id: &str,
    version: i32,
    input: &UpdateOfferInput,
) -> Result<()> {
    let current = load_content(tx, Target::Revision, revision_id).await?;
    let next = current.apply(input)?;
    let seller_type = query_owner::seller_type(tx, &offer.owner_id).await?;
    let ctx = CheckContext { seller_type: &seller_type, photo_count: 0, publishing: false };
    let prepared = prepare(pool, actor.city, next, ctx).await?;
    queries::update_content(tx, revision_id, version, &prepared.content).await
}

pub async fn announce_submission(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    actor: &Actor,
    offer: &OfferOwnerRow,
    revision_id: &str,
) -> Result<()> {
    if !queries::mark_submitted(tx, revision_id).await? {
        return Ok(());
    }
    let owner_user = events::owner_user(tx, &offer.owner_id).await?;
    outbox::enqueue(
        tx,
        actor.city,
        "offer",
        &offer.id,
        "offer.revision_submitted",
        events::offer_data(&offer.id, &offer.owner_id, owner_user, &offer.title_en, &offer.title_fr),
    )
    .await?;
    Ok(())
}

pub async fn apply_live_patch(
    pool: &PgPool,
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    actor: &Actor,
    offer: &OfferOwnerRow,
    input: &UpdateOfferInput,
) -> Result<String> {
    let (revision_id, version) = match queries::find_pending_tx(tx, &offer.id).await? {
        Some(row) => (row.id, row.version),
        None => {
            let id = queries::insert(tx, offer, actor.user_id().as_str()).await?;
            queries::copy_live_media(tx, &id, &offer.id).await?;
            (id, 1)
        }
    };
    patch_revision(pool, tx, actor, offer, &revision_id, version, input).await?;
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
    announce_submission(tx, actor, offer, &revision_id).await?;
    Ok(revision_id)
}
