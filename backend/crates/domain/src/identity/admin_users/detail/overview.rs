use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, AUDIT_READ, USERS_MANAGE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};
use crate::identity::messages::USER_NOT_FOUND;

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', u.id,
  'homeCityId', u.home_city_id,
  'firstName', u.first_name,
  'lastName', u.last_name,
  'email', u.email,
  'phone', u.phone,
  'status', u.status,
  'role', u.role,
  'language', u.preferred_language,
  'createdAt', u.created_at,
  'lastLoginAt', u.last_login_at,
  'emailVerifiedAt', u.email_verified_at,
  'phoneVerifiedAt', u.phone_verified_at,
  'revokedBefore', u.revoked_before,
  'deletedAt', u.deleted_at,
  'anonymizedAt', u.anonymized_at,
  'lastSeenAt', (SELECT MAX(d.last_seen_at) FROM devices d WHERE d.user_id = u.id),
  'firstSeenAt', (SELECT MIN(d.first_seen_at) FROM devices d WHERE d.user_id = u.id),
  'platforms', COALESCE((SELECT jsonb_agg(DISTINCT d.platform) FROM devices d WHERE d.user_id = u.id), '[]'::jsonb),
  'platformPermissions', (SELECT COUNT(*) FROM identity_grants g WHERE g.user_id = u.id AND g.scope_type = 'PLATFORM'),
  'figures', jsonb_build_object(
    'devices', (SELECT COUNT(*) FROM devices d WHERE d.user_id = u.id),
    'owners', (SELECT COUNT(*) FROM owner_members m WHERE m.user_id = u.id AND m.status = 'ACTIVE'),
    'views', (SELECT COALESCE(SUM(v.view_count), 0) FROM device_views v JOIN devices d ON d.id = v.device_id WHERE d.user_id = u.id),
    'postsViewed', (SELECT COUNT(*) FROM device_views v JOIN devices d ON d.id = v.device_id WHERE d.user_id = u.id),
    'favourites', (SELECT COUNT(*) FROM device_favorites f JOIN devices d ON d.id = f.device_id WHERE d.user_id = u.id),
    'following', (SELECT COUNT(*) FROM owner_followers f WHERE f.user_id = u.id),
    'reveals', (SELECT COUNT(*) FROM listing_contact_reveals c WHERE c.user_id = u.id),
    'logins', (SELECT COUNT(*) FROM identity_login_attempts a WHERE a.user_id = u.id AND a.success),
    'failedLogins', (SELECT COUNT(*) FROM identity_login_attempts a WHERE a.user_id = u.id AND NOT a.success),
    'activeSessions', (SELECT COUNT(*) FROM identity_refresh_sessions s WHERE s.user_id = u.id AND s.revoked_at IS NULL AND s.expires_at > now()),
    'reservations', (SELECT COUNT(*) FROM stay_reservations r WHERE r."guestUserId" = u.id),
    'messages', (SELECT COUNT(*) FROM chat_messages m WHERE m.sender_user_id = u.id),
    'reportsFiled', (SELECT (SELECT COUNT(*) FROM listing_reports r WHERE r.reporter_user_id = u.id) + (SELECT COUNT(*) FROM chat_reports r WHERE r.reporter_user_id = u.id)),
    'reportsReceived', (SELECT COUNT(*) FROM chat_reports r WHERE r.reported_user_id = u.id),
    'unreadNotifications', (SELECT COUNT(*) FROM notifications n WHERE n.user_id = u.id AND n.read_at IS NULL AND n.deleted_at IS NULL)
  )
) FROM identity_users u WHERE u.id = $1 AND u.home_city_id = $2
"#;

pub async fn overview(pool: &PgPool, actor: &Actor, user_id: &str) -> Result<DetailOverview> {
    actor.require_platform(USERS_MANAGE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(user_id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(USER_NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, user_id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, user_id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(USERS_MANAGE)?;
    if key.starts_with("activity") {
        actor.require_platform(ANALYTICS_READ)?;
    }
    if key.starts_with("audit") {
        actor.require_platform(AUDIT_READ)?;
    }
    let section = detail::find(&SECTIONS, key).ok_or_else(|| Error::not_found(USER_NOT_FOUND))?;
    let found: Option<String> = sqlx::query_scalar("SELECT id FROM identity_users WHERE id = $1 AND home_city_id = $2").bind(user_id).bind(actor.city.code()).fetch_optional(pool).await?;
    if found.is_none() {
        return Err(Error::not_found(USER_NOT_FOUND));
    }
    let page = page.validated()?;
    let (items, total) = detail::rows(pool, section, user_id, page).await?;
    Ok(SectionPage { items, total })
}
