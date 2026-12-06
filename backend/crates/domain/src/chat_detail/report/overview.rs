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
  'id', r.id,
  'status', r.status,
  'reasonCode', r.reason_code,
  'note', r.note,
  'conversationId', r.conversation_id,
  'conversationNumber', 'H' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0'),
  'messageId', r.message_id,
  'messageBody', m.body,
  'messageHasImage', m.image_key IS NOT NULL,
  'messageAt', m.created_at,
  'reporterId', r.reporter_user_id,
  'reporterName', COALESCE(NULLIF(trim(concat_ws(' ', rp.first_name, rp.last_name)), ''), rp.email, rp.phone),
  'reportedId', r.reported_user_id,
  'reportedName', COALESCE(NULLIF(trim(concat_ws(' ', rd.first_name, rd.last_name)), ''), rd.email, rd.phone),
  'resolvedById', r.resolved_by,
  'resolvedByName', NULLIF(trim(concat_ws(' ', rs.first_name, rs.last_name)), ''),
  'resolvedAt', r.resolved_at,
  'createdAt', r.created_at,
  'figures', jsonb_build_object(
    'reporterReports', (SELECT COUNT(*) FROM chat_reports x WHERE x.reporter_user_id = r.reporter_user_id),
    'reportedReports', (SELECT COUNT(*) FROM chat_reports x WHERE x.reported_user_id = r.reported_user_id),
    'reportedMessages', (SELECT COUNT(*) FROM chat_messages x WHERE x.sender_user_id = r.reported_user_id),
    'conversationMessages', (SELECT COUNT(*) FROM chat_messages x WHERE x.conversation_id = r.conversation_id)
  )
) FROM chat_reports r
JOIN chat_conversations c ON c.id = r.conversation_id
LEFT JOIN chat_messages m ON m.id = r.message_id
LEFT JOIN identity_users rp ON rp.id = r.reporter_user_id
LEFT JOIN identity_users rd ON rd.id = r.reported_user_id
LEFT JOIN identity_users rs ON rs.id = r.resolved_by
WHERE r.id = $1 AND r.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM chat_reports WHERE id = $1 AND city_id = $2";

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
