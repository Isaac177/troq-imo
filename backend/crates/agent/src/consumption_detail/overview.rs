use domain::detail::{self, DetailOverview, SectionPage};
use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AGENT_CONSUMPTION_READ, AUDIT_READ};
use sqlx::PgPool;

use super::sections::SECTIONS;

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'ownerId', o.id,
  'ownerName', o.display_name,
  'cdfPerCredit', COALESCE(ot.cdf_per_credit, $3::bigint),
  'customPrice', ot.cdf_per_credit IS NOT NULL,
  'assistantEnabled', COALESCE(ot.assistant_enabled, true),
  'balanceCdf', COALESCE((SELECT SUM(amount_cdf) FROM agent_credit_ledger WHERE owner_id = o.id), 0),
  'creditsBought', COALESCE((SELECT SUM(credits) FROM agent_credit_ledger WHERE owner_id = o.id AND reason = 'TOPUP'), 0),
  'creditsGranted', COALESCE((SELECT SUM(credits) FROM agent_credit_ledger WHERE owner_id = o.id AND reason = 'ADJUSTMENT' AND credits > 0), 0),
  'creditsRemoved', COALESCE(-(SELECT SUM(credits) FROM agent_credit_ledger WHERE owner_id = o.id AND reason = 'ADJUSTMENT' AND credits < 0), 0),
  'creditsSpentMonth', COALESCE((SELECT SUM(credits) FROM agent_tasks WHERE owner_id = o.id AND created_at >= m.since), 0),
  'cdfSpentMonth', COALESCE((SELECT SUM(cost_cdf) FROM agent_tasks WHERE owner_id = o.id AND created_at >= m.since), 0),
  'tasksMonth', (SELECT COUNT(*) FROM agent_tasks WHERE owner_id = o.id AND created_at >= m.since),
  'tokensMonth', COALESCE((SELECT SUM(input_tokens + output_tokens) FROM agent_tasks WHERE owner_id = o.id AND created_at >= m.since), 0),
  'tasksTotal', (SELECT COUNT(*) FROM agent_tasks WHERE owner_id = o.id),
  'tasksFailed', (SELECT COUNT(*) FROM agent_tasks WHERE owner_id = o.id AND status = 'FAILED'),
  'lastActivityAt', GREATEST(
    (SELECT MAX(created_at) FROM agent_credit_ledger WHERE owner_id = o.id),
    (SELECT MAX(updated_at) FROM agent_tasks WHERE owner_id = o.id)
  ),
  'termsUpdatedAt', ot.updated_at,
  'termsUpdatedById', ot.updated_by,
  'termsUpdatedByName', NULLIF(trim(concat_ws(' ', ub.first_name, ub.last_name)), '')
) FROM owners o
CROSS JOIN (SELECT date_trunc('month', now() AT TIME ZONE $4::text) AT TIME ZONE $4::text AS since) m
LEFT JOIN agent_owner_terms ot ON ot.owner_id = o.id
LEFT JOIN identity_users ub ON ub.id = ot.updated_by
WHERE o.id = $1 AND o.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM owners WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(AGENT_CONSUMPTION_READ)?;
    let platform = crate::pricing::platform(pool).await?.cdf_per_credit;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).bind(platform).bind(actor.city.timezone()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(AGENT_CONSUMPTION_READ)?;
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
