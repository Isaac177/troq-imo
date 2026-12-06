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
  'id', r.id,
  'recordNumber', 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0'),
  'reference', r.reference,
  'state', r.state,
  'source', r.source,
  'bookingMode', r."bookingMode",
  'currency', r.currency,
  'totalAmount', r."totalAmount",
  'commissionRateBps', r."commissionRateBps",
  'commissionAmount', r."commissionAmount",
  'operatorNetAmount', r."operatorNetAmount",
  'commissionChargedAmount', r."commissionChargedAmount",
  'cancellationChargeAmount', r."cancellationChargeAmount",
  'cancelledAt', r."cancelledAt",
  'cancellationReason', r."cancellationReason",
  'specialRequest', r."specialRequest",
  'specialRequestState', r."specialRequestState",
  'paymentRef', r."paymentRef",
  'approvalDeadlineAt', r."approvalDeadlineAt",
  'createdAt', r."createdAt",
  'updatedAt', r."updatedAt",
  'guestId', r."guestUserId",
  'guestName', NULLIF(trim(concat_ws(' ', g.first_name, g.last_name)), ''),
  'guestEmail', g.email,
  'guestPhone', g.phone,
  'propertyId', r."propertyId",
  'propertyName', p."nameEn",
  'propertyNumber', 'P' || CASE p.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(p.record_number::text, 5, '0'),
  'ownerId', r."operatorId",
  'ownerName', o.display_name,
  'checkIn', (SELECT MIN(i."checkIn") FROM stay_reservation_items i WHERE i."reservationId" = r.id),
  'checkOut', (SELECT MAX(i."checkOut") FROM stay_reservation_items i WHERE i."reservationId" = r.id),
  'figures', jsonb_build_object(
    'items', (SELECT COUNT(*) FROM stay_reservation_items i WHERE i."reservationId" = r.id),
    'messages', (SELECT COUNT(*) FROM stay_reservation_messages m WHERE m."reservationId" = r.id),
    'amendments', (SELECT COUNT(*) FROM stay_amendments a WHERE a."reservationId" = r.id),
    'cases', (SELECT COUNT(*) FROM stay_cases c WHERE c."reservationId" = r.id),
    'reviews', (SELECT COUNT(*) FROM stay_reviews v WHERE v."reservationId" = r.id),
    'tasks', (SELECT COUNT(*) FROM stay_operations_tasks t WHERE t."reservationItemId" IN (SELECT i.id FROM stay_reservation_items i WHERE i."reservationId" = $1))
  )
) FROM stay_reservations r
LEFT JOIN identity_users g ON g.id = r."guestUserId"
LEFT JOIN assets p ON p.id = r."propertyId"
LEFT JOIN owners o ON o.id = r."operatorId"
WHERE r.id = $1 AND r.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM stay_reservations WHERE id = $1 AND city_id = $2";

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
