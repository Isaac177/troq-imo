use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AUDIT_READ, PROPERTIES_MODERATE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'ownerId', o.id,
  'ownerName', o.display_name,
  'balance', COALESCE(ca.balance, 0),
  'accountUpdatedAt', ca."updatedAt",
  'rateBps', (SELECT r."rateBps" FROM stay_operator_commission_rates r WHERE r."operatorId" = o.id AND r."effectiveFrom" <= now() ORDER BY r."effectiveFrom" DESC LIMIT 1),
  'lastEntryAt', (SELECT MAX(e."createdAt") FROM stay_credit_entries e WHERE e."operatorId" = o.id),
  'figures', jsonb_build_object(
    'entries', (SELECT COUNT(*) FROM stay_credit_entries e WHERE e."operatorId" = o.id),
    'toppedUp', (SELECT COALESCE(SUM(e.amount), 0) FROM stay_credit_entries e WHERE e."operatorId" = o.id AND e."entryType" = 'TOPUP'),
    'commission', (SELECT COALESCE(-SUM(e.amount), 0) FROM stay_credit_entries e WHERE e."operatorId" = o.id AND e."entryType" = 'COMMISSION'),
    'pendingTopups', (SELECT COUNT(*) FROM stay_credit_topups t WHERE t."operatorId" = o.id AND t.state = 'PENDING'),
    'settlements', (SELECT COUNT(*) FROM stay_commission_batches b WHERE b."operatorId" = o.id)
  )
) FROM owners o
LEFT JOIN stay_credit_accounts ca ON ca."operatorId" = o.id
WHERE o.id = $1 AND o.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM owners WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(PROPERTIES_MODERATE)?;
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
