use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, AUDIT_READ, TRUST_MANAGE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', o.id,
  'recordNumber', 'O' || CASE o.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(o.record_number::text, 5, '0'),
  'displayName', o.display_name,
  'status', o.status,
  'verificationLevel', COALESCE(t.verification_level, 'NONE'),
  'strikes', COALESCE(t.strikes, 0),
  'limitedUntil', t.limited_until,
  'responseRate', t.response_rate,
  'responseSample', COALESCE(t.response_sample, 0),
  'recalculatedAt', t.recalculated_at,
  'updatedByName', NULLIF(trim(concat_ws(' ', ub.first_name, ub.last_name)), ''),
  'figures', jsonb_build_object(
    'strikes', (SELECT COUNT(*) FROM seller_trust_events e WHERE e.owner_id = o.id AND e.kind = 'STRIKE'),
    'activeStrikes', (SELECT COUNT(*) FROM seller_trust_events e WHERE e.owner_id = o.id AND e.kind = 'STRIKE' AND e.revoked_at IS NULL AND (e.expires_at IS NULL OR e.expires_at > now())),
    'verifications', (SELECT COUNT(*) FROM seller_trust_events e WHERE e.owner_id = o.id AND e.kind = 'VERIFICATION'),
    'events', (SELECT COUNT(*) FROM seller_trust_events e WHERE e.owner_id = o.id),
    'posts', (SELECT COUNT(*) FROM listings l WHERE l.owner_id = o.id),
    'livePosts', (SELECT COUNT(*) FROM listings l WHERE l.owner_id = o.id AND l.status = 'LIVE'),
    'reportsAgainst', (SELECT COUNT(*) FROM listing_reports r JOIN listings l ON l.id = r.listing_id WHERE l.owner_id = o.id),
    'openReports', (SELECT COUNT(*) FROM listing_reports r JOIN listings l ON l.id = r.listing_id WHERE l.owner_id = o.id AND r.status = 'OPEN'),
    'flaggedChecks', (SELECT COUNT(*) FROM moderation_checks c WHERE c.owner_id = o.id AND c.outcome <> 'PASS')
  )
) FROM owners o
LEFT JOIN seller_trust t ON t.owner_id = o.id
LEFT JOIN identity_users ub ON ub.id = t.updated_by
WHERE o.id = $1 AND o.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM owners WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(TRUST_MANAGE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(TRUST_MANAGE)?;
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
