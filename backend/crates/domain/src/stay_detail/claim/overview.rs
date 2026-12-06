use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, AUDIT_READ, PROPERTIES_MODERATE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', c.id,
  'recordNumber', 'C' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0'),
  'caseType', c."caseType",
  'state', c.state,
  'reason', c.reason,
  'resolution', c.resolution,
  'claimAmount', c."claimAmount",
  'deadlineAt', c."deadlineAt",
  'createdAt', c."createdAt",
  'closedAt', c."closedAt",
  'assignedToId', c."assignedToUserId",
  'assignedToName', NULLIF(trim(concat_ws(' ', a.first_name, a.last_name)), ''),
  'assignedAt', c."assignedAt",
  'escalatedAt', c."escalatedAt",
  'escalationReason', c."escalationReason",
  'reservationId', c."reservationId",
  'reservationNumber', 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0'),
  'reference', r.reference,
  'ownerId', c."operatorId",
  'ownerName', o.display_name,
  'propertyName', p."nameEn",
  'guestId', r."guestUserId",
  'guestName', NULLIF(trim(concat_ws(' ', g.first_name, g.last_name)), ''),
  'decision', (SELECT jsonb_build_object('decision', d.decision, 'approvedAmount', d."approvedAmount", 'reasonCode', d."reasonCode", 'decidedAt', d."decidedAt", 'payoutState', d."payoutState", 'payoutRef', d."payoutRef") FROM stay_claim_decisions d WHERE d."caseId" = c.id),
  'figures', jsonb_build_object(
    'evidence', (SELECT COUNT(*) FROM stay_case_evidence e WHERE e."caseId" = c.id),
    'statements', (SELECT COUNT(*) FROM stay_claim_statements s WHERE s."caseId" = c.id),
    'messages', (SELECT COUNT(*) FROM stay_reservation_messages m WHERE m."reservationId" = c."reservationId")
  )
) FROM stay_cases c
LEFT JOIN stay_reservations r ON r.id = c."reservationId"
LEFT JOIN owners o ON o.id = c."operatorId"
LEFT JOIN assets p ON p.id = r."propertyId"
LEFT JOIN identity_users a ON a.id = c."assignedToUserId"
LEFT JOIN identity_users g ON g.id = r."guestUserId"
WHERE c.id = $1 AND c.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM stay_cases WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    if key.starts_with("activity") {
        actor.require_platform(ANALYTICS_READ)?;
    }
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
