use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, AUDIT_READ, OWNERS_REVIEW_APPLICATIONS};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', a.id,
  'recordNumber', 'J' || CASE a.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(a.record_number::text, 5, '0'),
  'cityId', a.city_id,
  'displayName', a.display_name,
  'kind', a.kind,
  'status', a.status,
  'reasonCode', a.reason_code,
  'submittedAt', a.submitted_at,
  'decidedAt', a.decided_at,
  'createdAt', a.created_at,
  'applicantId', a.applicant_user_id,
  'applicantName', NULLIF(trim(concat_ws(' ', ap.first_name, ap.last_name)), ''),
  'applicantEmail', ap.email,
  'applicantPhone', ap.phone,
  'decidedById', a.decided_by,
  'decidedByName', NULLIF(trim(concat_ws(' ', dc.first_name, dc.last_name)), ''),
  'ownerId', a.owner_id,
  'ownerRecordNumber', (SELECT 'O' || CASE o.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(o.record_number::text, 5, '0') FROM owners o WHERE o.id = a.owner_id),
  'figures', jsonb_build_object(
    'documents', (SELECT COUNT(*) FROM owner_application_documents d WHERE d.application_id = a.id),
    'approvedDocuments', (SELECT COUNT(*) FROM owner_application_documents d WHERE d.application_id = a.id AND d.status = 'APPROVED'),
    'pendingDocuments', (SELECT COUNT(*) FROM owner_application_documents d WHERE d.application_id = a.id AND d.status = 'PENDING'),
    'rejectedDocuments', (SELECT COUNT(*) FROM owner_application_documents d WHERE d.application_id = a.id AND d.status = 'REJECTED'),
    'previousApplications', (SELECT COUNT(*) FROM owner_applications o WHERE o.applicant_user_id = a.applicant_user_id AND o.id <> a.id)
  )
) FROM owner_applications a
LEFT JOIN identity_users ap ON ap.id = a.applicant_user_id
LEFT JOIN identity_users dc ON dc.id = a.decided_by
WHERE a.id = $1 AND a.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM owner_applications WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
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
