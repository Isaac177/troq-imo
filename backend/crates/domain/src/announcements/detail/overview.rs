use kernel::auth::Actor;
use kernel::error::{codes::NOT_FOUND, Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, OFFERS_MODERATE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', p.id,
  'figures', jsonb_build_object(
    'media', (SELECT COUNT(*) FROM listing_media m WHERE m.listing_id = p.id),
    'views', (SELECT COALESCE(SUM(v.view_count), 0) FROM device_views v WHERE v.listing_id = p.id),
    'visitors', (SELECT COUNT(*) FROM device_views v WHERE v.listing_id = p.id),
    'favourites', (SELECT COUNT(*) FROM device_favorites f WHERE f.listing_id = p.id),
    'threads', (SELECT COUNT(*) FROM listing_threads t WHERE t.listing_id = p.id),
    'messages', (SELECT COUNT(*) FROM listing_messages m JOIN listing_threads t ON t.id = m.thread_id WHERE t.listing_id = p.id),
    'reveals', (SELECT COUNT(*) FROM listing_contact_reveals c WHERE c.listing_id = p.id),
    'reports', (SELECT COUNT(*) FROM listing_reports r WHERE r.listing_id = p.id),
    'openReports', (SELECT COUNT(*) FROM listing_reports r WHERE r.listing_id = p.id AND r.status = 'OPEN'),
    'revisions', (SELECT COUNT(*) FROM listing_revisions r WHERE r.listing_id = p.id),
    'promotions', (SELECT COUNT(*) FROM listing_promotions r WHERE r.listing_id = p.id)
  )
) FROM listings p WHERE p.id = $1 AND p.city_id = $2
"#;

pub async fn overview(pool: &PgPool, actor: &Actor, listing_id: &str) -> Result<DetailOverview> {
    actor.require_platform(OFFERS_MODERATE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(listing_id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, listing_id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, listing_id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(OFFERS_MODERATE)?;
    if key.starts_with("activity") {
        actor.require_platform(ANALYTICS_READ)?;
    }
    let section = detail::find(&SECTIONS, key).ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let found: Option<String> = sqlx::query_scalar("SELECT id FROM listings WHERE id = $1 AND city_id = $2").bind(listing_id).bind(actor.city.code()).fetch_optional(pool).await?;
    if found.is_none() {
        return Err(Error::not_found(NOT_FOUND));
    }
    let page = page.validated()?;
    let (items, total) = detail::rows(pool, section, listing_id, page).await?;
    Ok(SectionPage { items, total })
}
