use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AUDIT_READ, CHAT_SUPPORT};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', c.id,
  'recordNumber', 'H' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0'),
  'kind', c.kind,
  'status', c.status,
  'subjectType', c.subject_type,
  'subjectId', c.subject_id,
  'subjectTitle', CASE c.subject_type
    WHEN 'OFFER' THEN (SELECT listing_title(o, 'en') FROM listings o WHERE o.id = c.subject_id)
    WHEN 'RESERVATION' THEN (SELECT 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0') FROM stay_reservations r WHERE r.id = c.subject_id)
  END,
  'userId', c.user_id,
  'userName', COALESCE(NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), ''), u.email, u.phone),
  'ownerId', c.owner_id,
  'ownerName', h.display_name,
  'assignedStaffId', c.assigned_staff_id,
  'assignedStaffName', NULLIF(trim(concat_ws(' ', st.first_name, st.last_name)), ''),
  'createdById', c.created_by,
  'createdByName', NULLIF(trim(concat_ws(' ', cb.first_name, cb.last_name)), ''),
  'blockedSide', c.blocked_side,
  'blockedAt', c.blocked_at,
  'createdAt', c.created_at,
  'lastMessageAt', c.last_message_at,
  'figures', jsonb_build_object(
    'messages', (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id),
    'userMessages', (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.sender_side = 'USER'),
    'ownerMessages', (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.sender_side = 'OWNER'),
    'staffMessages', (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.sender_side = 'STAFF'),
    'images', (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.image_key IS NOT NULL),
    'openReports', (SELECT COUNT(*) FROM chat_reports r WHERE r.conversation_id = c.id AND r.status = 'OPEN')
  )
) FROM chat_conversations c
LEFT JOIN identity_users u ON u.id = c.user_id
LEFT JOIN owners h ON h.id = c.owner_id
LEFT JOIN identity_users st ON st.id = c.assigned_staff_id
LEFT JOIN identity_users cb ON cb.id = c.created_by
WHERE c.id = $1 AND c.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM chat_conversations WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(CHAT_SUPPORT)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(CHAT_SUPPORT)?;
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
