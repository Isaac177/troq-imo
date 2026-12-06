use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::permissions::names::OWNERS_REVIEW_APPLICATIONS;
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};
use kernel::error::codes::NOT_FOUND;

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', o.id,
  'cityId', o.city_id,
  'displayName', o.display_name,
  'kind', o.kind,
  'status', o.status,
  'recordNumber', 'O' || CASE o.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(o.record_number::text, 5, '0'),
  'createdAt', o.created_at,
  'guestContactPhone', o.guest_contact_phone,
  'guestContactEmail', o.guest_contact_email,
  'whatsappNumber', o.whatsapp_number,
  'logoUpdatedAt', o.logo_updated_at,
  'deletedAt', o.deleted_at,
  'deletedBy', o.deleted_by,
  'deletionReason', o.deletion_reason,
  'deletedFromStatus', o.deleted_from_status,
  'lastActiveAt', (SELECT MAX(u.last_login_at) FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = o.id),
  'plan', (SELECT jsonb_build_object('name', p.name_en, 'status', s.status, 'endsAt', s.ends_at)
           FROM owner_plan_subscriptions s JOIN plans p ON p.id = s.plan_id WHERE s.owner_id = o.id ORDER BY s.started_at DESC LIMIT 1),
  'trust', (SELECT jsonb_build_object('verificationLevel', t.verification_level, 'strikes', t.strikes, 'limitedUntil', t.limited_until, 'responseRate', t.response_rate, 'responseSample', t.response_sample)
            FROM seller_trust t WHERE t.owner_id = o.id),
  'figures', jsonb_build_object(
    'activeMembers', (SELECT COUNT(*) FROM owner_members m WHERE m.owner_id = o.id AND m.status = 'ACTIVE'),
    'properties', (SELECT COUNT(*) FROM assets p WHERE p."operatorId" = o.id AND p.deleted_at IS NULL),
    'posts', (SELECT COUNT(*) FROM listings l WHERE l.owner_id = o.id AND l.deleted_at IS NULL),
    'livePosts', (SELECT COUNT(*) FROM listings l WHERE l.owner_id = o.id AND l.status = 'LIVE'),
    'reservations', (SELECT COUNT(*) FROM stay_reservations r WHERE r."operatorId" = o.id),
    'followers', (SELECT COUNT(*) FROM owner_followers f WHERE f.owner_id = o.id),
    'views', (SELECT COALESCE(SUM(v.view_count), 0) FROM device_views v JOIN listings l ON l.id = v.listing_id WHERE l.owner_id = o.id),
    'favourites', (SELECT COUNT(*) FROM device_favorites d JOIN listings l ON l.id = d.listing_id WHERE l.owner_id = o.id),
    'assistantCredits', (SELECT COALESCE(SUM(e.credits), 0) FROM agent_credit_ledger e WHERE e.owner_id = o.id),
    'commissionBalance', (SELECT e."balanceAfter" FROM stay_credit_entries e WHERE e."operatorId" = o.id ORDER BY e."createdAt" DESC, e.id DESC LIMIT 1),
    'commissionRateBps', (SELECT c."rateBps" FROM stay_operator_commission_rates c WHERE c."operatorId" = o.id ORDER BY c."effectiveFrom" DESC LIMIT 1)
  )
) FROM owners o WHERE o.id = $1 AND o.city_id = $2
"#;

pub async fn overview(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<DetailOverview> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(owner_id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, owner_id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, owner_id: &str, key: &str, page: kernel::paging::PageRequest) -> Result<SectionPage> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let section = detail::find(&SECTIONS, key).ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let owned: Option<String> = sqlx::query_scalar("SELECT id FROM owners WHERE id = $1 AND city_id = $2").bind(owner_id).bind(actor.city.code()).fetch_optional(pool).await?;
    if owned.is_none() {
        return Err(Error::not_found(NOT_FOUND));
    }
    let page = page.validated()?;
    let (items, total) = detail::rows(pool, section, owner_id, page).await?;
    Ok(SectionPage { items, total })
}
