use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AUDIT_READ, PLANS_APPROVE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
WITH running AS (
  SELECT l.id,
    COALESCE(SUM(l.amount_cdf) OVER w - l.amount_cdf, 0) AS before_cdf,
    COALESCE(SUM(l.amount_cdf) OVER w, 0) AS after_cdf
  FROM agent_credit_ledger l
  WHERE l.owner_id = (SELECT owner_id FROM agent_credit_ledger WHERE id = $1) AND l.city_id = $2
  WINDOW w AS (ORDER BY l.created_at, l.id)
)
SELECT jsonb_build_object(
  'id', v.id,
  'recordNumber', 'L' || CASE v.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(v.record_number::text, 5, '0'),
  'reason', v.reason,
  'kind', CASE WHEN v.reason = 'ADJUSTMENT' AND v.amount_cdf > 0 THEN 'GRANT' WHEN v.reason = 'ADJUSTMENT' THEN 'REMOVE' ELSE v.reason END,
  'amountCdf', v.amount_cdf,
  'credits', v.credits,
  'note', v.note,
  'taskId', v.task_id,
  'ownerId', v.owner_id,
  'ownerName', o.display_name,
  'createdById', v.created_by,
  'createdByName', NULLIF(trim(concat_ws(' ', cb.first_name, cb.last_name)), ''),
  'createdAt', v.created_at,
  'balanceBefore', r.before_cdf,
  'balanceAfter', r.after_cdf,
  'figures', jsonb_build_object(
    'ownerMovements', (SELECT COUNT(*) FROM agent_credit_ledger x WHERE x.owner_id = v.owner_id),
    'ownerBalance', (SELECT COALESCE(SUM(x.amount_cdf), 0) FROM agent_credit_ledger x WHERE x.owner_id = v.owner_id)
  )
) FROM agent_credit_ledger v
JOIN running r ON r.id = v.id
LEFT JOIN owners o ON o.id = v.owner_id
LEFT JOIN identity_users cb ON cb.id = v.created_by
WHERE v.id = $1 AND v.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM agent_credit_ledger WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(PLANS_APPROVE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(PLANS_APPROVE)?;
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
