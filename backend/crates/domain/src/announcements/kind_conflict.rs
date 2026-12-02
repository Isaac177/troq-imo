use kernel::error::{Error, Result};
use serde::Serialize;
use serde_json::json;
use sqlx::{PgPool, Postgres, Transaction};
use utoipa::ToSchema;

use super::messages::OFFER_KIND_CONFLICT;
use super::types::{LIVE, PAUSED, PENDING};

pub fn kind_sql(alias: &str) -> String {
    let prefix = if alias.is_empty() { String::new() } else { format!("{alias}.") };
    format!(
        "CASE {prefix}listing_type WHEN 'SELL' THEN 'sale' WHEN 'RENT_LONG' THEN 'rent_long' WHEN 'RENT_SHORT' THEN 'rent_nightly' END"
    )
}

pub const OCCUPYING_STATUSES: [&str; 3] = [LIVE, PENDING, PAUSED];

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct KindConflict {
    pub offer_id: String,
    pub offer_kind: String,
    pub status: String,
}

fn conflict_error(kind: &str, conflict: &KindConflict) -> Error {
    Error::conflict(OFFER_KIND_CONFLICT).with_params(json!({
        "offerKind": kind,
        "blockingOfferId": conflict.offer_id,
        "blockingOfferKind": conflict.offer_kind,
        "blockingOfferStatus": conflict.status,
    }))
}

pub async fn lock_property(tx: &mut Transaction<'_, Postgres>, property_id: &str) -> Result<()> {
    sqlx::query("SELECT id FROM assets WHERE id = $1 FOR UPDATE")
        .bind(property_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn find_in_tx(
    tx: &mut Transaction<'_, Postgres>,
    property_id: &str,
    kind: &str,
    exclude_id: &str,
) -> Result<Option<KindConflict>> {
    let row: Option<(String, String, String)> = sqlx::query_as(
        &format!(
            "SELECT id, {kind} AS offer_kind, status FROM listings
             WHERE property_id = $1 AND {kind} <> $2 AND id <> $3
               AND status = ANY($4)
             ORDER BY CASE status WHEN 'LIVE' THEN 0 WHEN 'PENDING' THEN 1 ELSE 2 END, updated_at DESC, id
             LIMIT 1",
            kind = kind_sql("")
        ),
    )
    .bind(property_id)
    .bind(kind)
    .bind(exclude_id)
    .bind(OCCUPYING_STATUSES.to_vec())
    .fetch_optional(&mut **tx)
    .await?;
    Ok(row.map(|(offer_id, offer_kind, status)| KindConflict {
        offer_id,
        offer_kind,
        status,
    }))
}

pub async fn ensure_exclusive(
    tx: &mut Transaction<'_, Postgres>,
    property_id: &str,
    kind: &str,
    exclude_id: &str,
) -> Result<()> {
    lock_property(tx, property_id).await?;
    match find_in_tx(tx, property_id, kind, exclude_id).await? {
        Some(conflict) => Err(conflict_error(kind, &conflict)),
        None => Ok(()),
    }
}

pub async fn early_check(
    pool: &PgPool,
    property_id: &str,
    kind: &str,
    exclude_id: &str,
) -> Result<Option<KindConflict>> {
    let row: Option<(String, String, String)> = sqlx::query_as(
        &format!(
            "SELECT id, {kind} AS offer_kind, status FROM listings
             WHERE property_id = $1 AND {kind} <> $2 AND id <> $3
               AND status = ANY($4)
             ORDER BY CASE status WHEN 'LIVE' THEN 0 WHEN 'PENDING' THEN 1 ELSE 2 END, updated_at DESC, id
             LIMIT 1",
            kind = kind_sql("")
        ),
    )
    .bind(property_id)
    .bind(kind)
    .bind(exclude_id)
    .bind(OCCUPYING_STATUSES.to_vec())
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(offer_id, offer_kind, status)| KindConflict {
        offer_id,
        offer_kind,
        status,
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn drafts_and_decided_posts_do_not_occupy_the_property() {
        assert!(!OCCUPYING_STATUSES.contains(&"DRAFT"));
        assert!(!OCCUPYING_STATUSES.contains(&"EXPIRED"));
        assert!(!OCCUPYING_STATUSES.contains(&"REMOVED"));
        assert!(!OCCUPYING_STATUSES.contains(&"REJECTED"));
        assert!(!OCCUPYING_STATUSES.contains(&"CHANGES_REQUESTED"));
    }

    #[test]
    fn live_pending_and_paused_posts_occupy_the_property() {
        assert!(OCCUPYING_STATUSES.contains(&"LIVE"));
        assert!(OCCUPYING_STATUSES.contains(&"PENDING"));
        assert!(OCCUPYING_STATUSES.contains(&"PAUSED"));
    }
}
