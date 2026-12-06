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
  'id', t.id,
  'recordNumber', 'Q' || CASE t.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(t.record_number::text, 5, '0'),
  'taskType', t."taskType",
  'state', t.state,
  'priority', t.priority,
  'checklist', t.checklist,
  'attachments', t.attachments,
  'version', t.version,
  'createdAt', t."createdAt",
  'updatedAt', t."updatedAt",
  'completedAt', t."completedAt",
  'assigneeId', t."assigneeUserId",
  'assigneeName', NULLIF(trim(concat_ws(' ', a.first_name, a.last_name)), ''),
  'propertyId', t."propertyId",
  'propertyName', p."nameEn",
  'unit', pu."localCode",
  'reservationId', r.id,
  'reservationNumber', 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0'),
  'reference', r.reference,
  'figures', jsonb_build_object(
    'propertyTasks', (SELECT COUNT(*) FROM stay_operations_tasks x WHERE x."propertyId" = t."propertyId" AND x.id <> t.id),
    'openPropertyTasks', (SELECT COUNT(*) FROM stay_operations_tasks x WHERE x."propertyId" = t."propertyId" AND x.state IN ('OPEN', 'IN_PROGRESS')),
    'unitTasks', (SELECT COUNT(*) FROM stay_operations_tasks x WHERE x."physicalUnitId" = t."physicalUnitId" AND x.id <> t.id)
  )
) FROM stay_operations_tasks t
LEFT JOIN identity_users a ON a.id = t."assigneeUserId"
LEFT JOIN assets p ON p.id = t."propertyId"
LEFT JOIN stay_physical_units pu ON pu.id = t."physicalUnitId"
LEFT JOIN stay_reservation_items ri ON ri.id = t."reservationItemId"
LEFT JOIN stay_reservations r ON r.id = ri."reservationId"
WHERE t.id = $1 AND t.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM stay_operations_tasks WHERE id = $1 AND city_id = $2";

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
