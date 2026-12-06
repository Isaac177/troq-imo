use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AUDIT_READ, BILLING_SETTLEMENTS};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', b.id,
  'recordNumber', 'S' || CASE b.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(b.record_number::text, 5, '0'),
  'reference', b.reference,
  'state', b.state,
  'periodFrom', b."periodFrom",
  'periodTo', b."periodTo",
  'reservationCount', b."reservationCount",
  'commissionTotal', b."commissionTotal",
  'paymentRef', b."paymentRef",
  'reasonCode', b."reasonCode",
  'ownerId', b."operatorId",
  'ownerName', o.display_name,
  'createdById', b."createdByUserId",
  'createdByName', NULLIF(trim(concat_ws(' ', cu.first_name, cu.last_name)), ''),
  'stateChangedById', b."stateChangedByUserId",
  'stateChangedByName', NULLIF(trim(concat_ws(' ', su.first_name, su.last_name)), ''),
  'createdAt', b."createdAt",
  'updatedAt', b."updatedAt",
  'payout', CASE WHEN pa.owner_id IS NULL THEN NULL ELSE jsonb_build_object(
    'method', pa.method,
    'accountName', pa.account_name,
    'provider', pa.provider,
    'maskedNumber', '***' || right(pa.account_number, 4)
  ) END,
  'figures', jsonb_build_object(
    'items', (SELECT COUNT(*) FROM stay_commission_batch_items i WHERE i."batchId" = b.id),
    'baseTotal', (SELECT COALESCE(SUM(i."baseAmount"), 0) FROM stay_commission_batch_items i WHERE i."batchId" = b.id),
    'ownerSettlements', (SELECT COUNT(*) FROM stay_commission_batches x WHERE x."operatorId" = b."operatorId"),
    'ownerPaid', (SELECT COALESCE(SUM(x."commissionTotal"), 0) FROM stay_commission_batches x WHERE x."operatorId" = b."operatorId" AND x.state = 'PAID')
  )
) FROM stay_commission_batches b
LEFT JOIN owners o ON o.id = b."operatorId"
LEFT JOIN owner_payout_accounts pa ON pa.owner_id = b."operatorId"
LEFT JOIN identity_users cu ON cu.id = b."createdByUserId"
LEFT JOIN identity_users su ON su.id = b."stateChangedByUserId"
WHERE b.id = $1 AND b.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM stay_commission_batches WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    if key.starts_with("audit") {
        actor.require_platform(AUDIT_READ)?;
    }
    let section = detail::find(&SECTIONS, key).ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let found: Option<String> = sqlx::query_scalar(EXISTS_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    if found.is_none() {
        return Err(Error::not_found(NOT_FOUND));
    }
    let page = page.validated()?;
    let (items, total) = detail::rows(pool, section, id, page).await?;
    Ok(SectionPage { items, total })
}
