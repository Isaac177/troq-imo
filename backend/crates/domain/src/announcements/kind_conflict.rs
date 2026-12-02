use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use serde::Serialize;
use serde_json::json;
use sqlx::{PgPool, Postgres, Transaction};
use utoipa::ToSchema;

use super::messages::OFFER_KIND_CONFLICT;
use super::types::{LIVE, PAUSED, PENDING};

pub fn kind_sql(alias: &str) -> String {
    let prefix = if alias.is_empty() { String::new() } else { format!("{alias}.") };
    format!(
        "COALESCE({prefix}offer_kind, CASE {prefix}listing_type WHEN 'SELL' THEN 'sale' WHEN 'RENT_LONG' THEN 'rent_long' WHEN 'RENT_SHORT' THEN 'rent_nightly' END)"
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

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct KindAvailability {
    pub offer_kind: String,
    pub available: bool,
    pub blocking_offer_id: Option<String>,
    pub blocking_offer_kind: Option<String>,
    pub blocking_offer_status: Option<String>,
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
    sqlx::query("SELECT id FROM stay_properties WHERE id = $1 FOR UPDATE")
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

pub async fn availability(
    pool: &PgPool,
    city: kernel::city::City,
    owner_id: &str,
    property_id: &str,
    _page: PageRequest,
) -> Result<Vec<KindAvailability>> {
    let kinds: Vec<String> = sqlx::query_scalar(
        r#"SELECT k.code FROM offer_kinds k
           JOIN city_offer_kinds c ON c.offer_kind = k.code AND c.city_id = $1 AND c.enabled
           WHERE k.active ORDER BY k.code"#,
    )
    .bind(city.code())
    .fetch_all(pool)
    .await?;
    let rows: Vec<(String, String, String)> = sqlx::query_as(
&format!(
            "SELECT {kind} AS offer_kind, id, status FROM listings
             WHERE property_id = $1 AND owner_id = $2 AND status = ANY($3) AND {kind} IS NOT NULL",
            kind = kind_sql("")
        ),
    )
    .bind(property_id)
    .bind(owner_id)
    .bind(OCCUPYING_STATUSES.to_vec())
    .fetch_all(pool)
    .await?;
    Ok(kinds
        .into_iter()
        .map(|kind| {
            let blocker = rows
                .iter()
                .filter(|(offer_kind, _, _)| offer_kind.as_str() != kind.as_str())
                .min_by_key(|(_, _, status)| match status.as_str() {
                    LIVE => 0,
                    PENDING => 1,
                    _ => 2,
                });
            KindAvailability {
                offer_kind: kind,
                available: blocker.is_none(),
                blocking_offer_id: blocker.map(|(_, id, _)| id.clone()),
                blocking_offer_kind: blocker.map(|(offer_kind, _, _)| offer_kind.clone()),
                blocking_offer_status: blocker.map(|(_, _, status)| status.clone()),
            }
        })
        .collect())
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
