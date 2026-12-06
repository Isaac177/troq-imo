use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AUDIT_READ, PLANS_APPROVE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', v.id,
  'recordNumber', 'X' || CASE v.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(v.record_number::text, 5, '0'),
  'status', v.status,
  'credits', v.credits,
  'cdfPerCredit', v.cdf_per_credit,
  'amountCdf', v.amount_cdf,
  'currency', v.currency,
  'chargedAmount', v.charged_amount,
  'cdfPerUnit', CASE WHEN v.rate_scaled IS NULL THEN NULL ELSE v.rate_scaled / 10000.0 END,
  'provider', v.provider,
  'phone', v.phone,
  'paymentRef', v.payment_ref,
  'reason', v.reason,
  'ledgerId', v.ledger_id,
  'ownerId', v.owner_id,
  'ownerName', o.display_name,
  'requestedById', v.user_id,
  'requestedByName', NULLIF(trim(concat_ws(' ', rq.first_name, rq.last_name)), ''),
  'decidedAt', v.decided_at,
  'createdAt', v.created_at,
  'figures', jsonb_build_object(
    'ownerPurchases', (SELECT COUNT(*) FROM agent_credit_purchases x WHERE x.owner_id = v.owner_id),
    'ownerCompleted', (SELECT COUNT(*) FROM agent_credit_purchases x WHERE x.owner_id = v.owner_id AND x.status = 'COMPLETED'),
    'ownerCredits', (SELECT COALESCE(SUM(x.credits), 0) FROM agent_credit_purchases x WHERE x.owner_id = v.owner_id AND x.status = 'COMPLETED')
  )
) FROM agent_credit_purchases v
LEFT JOIN owners o ON o.id = v.owner_id
LEFT JOIN identity_users rq ON rq.id = v.user_id
WHERE v.id = $1 AND v.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM agent_credit_purchases WHERE id = $1 AND city_id = $2";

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
