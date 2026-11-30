use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;

use super::media_service::to_view;
use super::media_view::OfferMediaView;
use super::messages::OFFER_MEDIA_ORDER_INVALID;
use super::query_media;
use super::service_scope::{ensure_media_editable, ensure_version, locked_offer};
use super::types::ReorderOfferMediaInput;

pub async fn reorder(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: ReorderOfferMediaInput,
) -> Result<Vec<OfferMediaView>> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_media_editable(&offer)?;
    ensure_version(offer.version, input.expected_version)?;
    let current = query_media::positions(&mut tx, offer_id).await?;
    let mut requested = input.media_ids.clone();
    requested.sort();
    requested.dedup();
    let mut expected = current.clone();
    expected.sort();
    if requested != expected {
        return Err(Error::bad_request(OFFER_MEDIA_ORDER_INVALID));
    }
    query_media::apply_positions(&mut tx, offer_id, &input.media_ids).await?;
    if !query_media::bump_offer(&mut tx, offer_id, offer.version).await? {
        return Err(Error::conflict(super::messages::OFFER_VERSION_CONFLICT));
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.media_reordered",
            resource_type: "offer",
            resource_id: offer_id,
            reason: None,
            change: json!({ "mediaIds": input.media_ids }),
        },
    )
    .await?;
    tx.commit().await?;
    let rows = query_media::all(pool, offer_id).await?;
    let mut views = Vec::with_capacity(rows.len());
    for row in rows {
        views.push(to_view(kernel, row).await);
    }
    Ok(views)
}
