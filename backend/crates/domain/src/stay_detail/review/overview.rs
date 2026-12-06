use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, AUDIT_READ, REVIEWS_MODERATE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', v.id,
  'rating', v.rating,
  'comment', v.comment,
  'status', v.status,
  'operatorReply', v."operatorReply",
  'operatorRepliedAt', v."operatorRepliedAt",
  'moderatedAt', v."moderatedAt",
  'moderatedByName', NULLIF(trim(concat_ws(' ', m.first_name, m.last_name)), ''),
  'createdAt', v."createdAt",
  'guestId', v."guestUserId",
  'guestName', NULLIF(trim(concat_ws(' ', g.first_name, g.last_name)), ''),
  'propertyId', v."propertyId",
  'propertyName', p."nameEn",
  'ownerId', v."operatorId",
  'ownerName', o.display_name,
  'reservationId', v."reservationId",
  'reservationNumber', 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0'),
  'reference', r.reference,
  'figures', jsonb_build_object(
    'propertyAverage', (SELECT ROUND(AVG(x.rating)::numeric, 2) FROM stay_reviews x WHERE x."propertyId" = v."propertyId" AND x.status = 'APPROVED'),
    'propertyReviews', (SELECT COUNT(*) FROM stay_reviews x WHERE x."propertyId" = v."propertyId"),
    'guestReviews', (SELECT COUNT(*) FROM stay_reviews x WHERE x."guestUserId" = v."guestUserId")
  )
) FROM stay_reviews v
LEFT JOIN identity_users g ON g.id = v."guestUserId"
LEFT JOIN identity_users m ON m.id = v."moderatedBy"
LEFT JOIN assets p ON p.id = v."propertyId"
LEFT JOIN owners o ON o.id = v."operatorId"
LEFT JOIN stay_reservations r ON r.id = v."reservationId"
WHERE v.id = $1 AND v.city_id = $2
"#;

const EXISTS_SQL: &str = "SELECT id FROM stay_reviews WHERE id = $1 AND city_id = $2";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(REVIEWS_MODERATE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(REVIEWS_MODERATE)?;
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
