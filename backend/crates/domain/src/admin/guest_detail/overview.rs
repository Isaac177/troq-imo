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
  'id', u.id,
  'firstName', u.first_name,
  'lastName', u.last_name,
  'email', u.email,
  'phone', u.phone,
  'status', u.status,
  'language', u.preferred_language,
  'createdAt', u.created_at,
  'lastLoginAt', u.last_login_at,
  'emailVerifiedAt', u.email_verified_at,
  'phoneVerifiedAt', u.phone_verified_at,
  'deletedAt', u.deleted_at,
  'lastSeenAt', (SELECT MAX(d.last_seen_at) FROM devices d WHERE d.user_id = u.id),
  'firstBookingAt', (SELECT MIN(r."createdAt") FROM stay_reservations r WHERE r."guestUserId" = u.id),
  'lastBookingAt', (SELECT MAX(r."createdAt") FROM stay_reservations r WHERE r."guestUserId" = u.id),
  'figures', jsonb_build_object(
    'reservations', (SELECT COUNT(*) FROM stay_reservations r WHERE r."guestUserId" = u.id),
    'activeReservations', (SELECT COUNT(*) FROM stay_reservations r WHERE r."guestUserId" = u.id AND r.state IN ('REQUESTED', 'PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN')),
    'cancelled', (SELECT COUNT(*) FROM stay_reservations r WHERE r."guestUserId" = u.id AND r.state = 'CANCELLED'),
    'lifetimeSpend', (SELECT COALESCE(SUM(r."totalAmount"), 0) FROM stay_reservations r WHERE r."guestUserId" = u.id AND r.state NOT IN ('CANCELLED', 'DECLINED', 'EXPIRED', 'NO_SHOW')),
    'reviews', (SELECT COUNT(*) FROM stay_reviews v WHERE v."guestUserId" = u.id),
    'cases', (SELECT COUNT(*) FROM stay_cases c JOIN stay_reservations r ON r.id = c."reservationId" WHERE r."guestUserId" = u.id),
    'favourites', (SELECT COUNT(*) FROM device_favorites f JOIN devices d ON d.id = f.device_id WHERE d.user_id = u.id),
    'views', (SELECT COALESCE(SUM(v.view_count), 0) FROM device_views v JOIN devices d ON d.id = v.device_id WHERE d.user_id = u.id),
    'reportsFiled', (SELECT COUNT(*) FROM listing_reports r WHERE r.reporter_user_id = u.id),
    'devices', (SELECT COUNT(*) FROM devices d WHERE d.user_id = u.id)
  )
) FROM identity_users u WHERE u.id = $1 AND u.home_city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM identity_users WHERE id = $1 AND home_city_id = $2";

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
