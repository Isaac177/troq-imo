use kernel::auth::Actor;
use kernel::error::{codes::NOT_FOUND, Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::PROPERTIES_MODERATE;
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', p.id,
  'figures', jsonb_build_object(
    'photos', (SELECT COUNT(*) FROM stay_property_media m WHERE m."propertyId" = p.id),
    'unitTypes', (SELECT COUNT(*) FROM stay_unit_types t WHERE t."propertyId" = p.id),
    'units', (SELECT COUNT(*) FROM stay_physical_units u WHERE u."propertyId" = p.id),
    'posts', (SELECT COUNT(*) FROM listings l WHERE l.property_id = p.id AND l.deleted_at IS NULL),
    'reservations', (SELECT COUNT(*) FROM stay_reservations r WHERE r."propertyId" = p.id),
    'revenue', (SELECT COALESCE(SUM(r."totalAmount"), 0) FROM stay_reservations r WHERE r."propertyId" = p.id),
    'rating', (SELECT ROUND(AVG(v.rating)::numeric, 2) FROM stay_reviews v WHERE v."propertyId" = p.id),
    'reviews', (SELECT COUNT(*) FROM stay_reviews v WHERE v."propertyId" = p.id),
    'views', (SELECT COALESCE(SUM(v.view_count), 0) FROM device_views v JOIN listings l ON l.id = v.listing_id WHERE l.property_id = p.id),
    'favourites', (SELECT COUNT(*) FROM device_favorites f JOIN listings l ON l.id = f.listing_id WHERE l.property_id = p.id),
    'pendingRevisions', (SELECT COUNT(*) FROM stay_property_revisions r WHERE r."propertyId" = p.id AND r."reviewStatus" = 'SUBMITTED')
  )
) FROM assets p WHERE p.id = $1 AND p.city_id = $2
"#;

pub async fn overview(pool: &PgPool, actor: &Actor, property_id: &str) -> Result<DetailOverview> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(property_id).bind(actor.city.code()).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::counts(pool, &SECTIONS, property_id).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, property_id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let section = detail::find(&SECTIONS, key).ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let found: Option<String> = sqlx::query_scalar("SELECT id FROM assets WHERE id = $1 AND city_id = $2").bind(property_id).bind(actor.city.code()).fetch_optional(pool).await?;
    if found.is_none() {
        return Err(Error::not_found(NOT_FOUND));
    }
    let page = page.validated()?;
    let (items, total) = detail::rows(pool, section, property_id, page).await?;
    Ok(SectionPage { items, total })
}
