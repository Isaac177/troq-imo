use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::PgPool;

use super::audit_action::audit_action;
use super::queries;
use super::service::MediaTarget;
use super::types::{PropertyMediaView, ReorderMediaInput};
use crate::properties::messages::MEDIA_ORDER_INVALID;

pub async fn reorder(
    pool: &PgPool,
    actor: &Actor,
    owner: MediaTarget<'_>,
    input: ReorderMediaInput,
) -> Result<Vec<PropertyMediaView>> {
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    queries::lock_owner(&mut tx, owner.kind, owner.id).await?;
    let current = queries::list(pool, owner.kind, owner.id).await?;
    let mut requested = input.media_ids.clone();
    requested.sort();
    requested.dedup();
    let mut expected: Vec<String> = current.into_iter().map(|item| item.id).collect();
    expected.sort();
    if requested != expected {
        return Err(Error::bad_request(MEDIA_ORDER_INVALID));
    }
    queries::reorder(&mut tx, owner.kind, owner.id, &input.media_ids).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: audit_action(owner.kind, "media_updated"),
            resource_type: owner.kind.resource_type(),
            resource_id: owner.id,
            reason: None,
            change: json!({ "mediaIds": input.media_ids }),
        },
    )
    .await?;
    tx.commit().await?;
    queries::list(pool, owner.kind, owner.id).await
}
