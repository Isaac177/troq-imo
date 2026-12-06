use kernel::auth::Actor;
use kernel::error::codes::NOT_FOUND;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;
use kernel::permissions::names::{AUDIT_READ, PLANS_MANAGE};
use sqlx::PgPool;

use super::sections::SECTIONS;
use crate::detail::{self, DetailOverview, SectionPage};

const RECORD_SQL: &str = r#"
SELECT jsonb_build_object(
  'id', p.id,
  'code', p.code,
  'nameEn', p.name_en,
  'nameFr', p.name_fr,
  'activeOfferLimit', p.active_offer_limit,
  'priceCdf', p.price_cdf,
  'periodDays', p.period_days,
  'isFree', p.is_free,
  'status', p.status,
  'position', p.position,
  'createdAt', p.created_at,
  'updatedAt', p.updated_at,
  'figures', jsonb_build_object(
    'activeSubscribers', (SELECT COUNT(*) FROM owner_plan_subscriptions s WHERE s.plan_id = p.id AND s.city_id = $2 AND s.status = 'ACTIVE'),
    'totalSubscribers', (SELECT COUNT(*) FROM owner_plan_subscriptions s WHERE s.plan_id = p.id AND s.city_id = $2),
    'pendingPayments', (SELECT COUNT(*) FROM plan_payments x WHERE x.plan_id = p.id AND x.city_id = $2 AND x.status = 'PENDING'),
    'revenueCdf', (SELECT COALESCE(SUM(x.amount_cdf), 0) FROM plan_payments x WHERE x.plan_id = p.id AND x.city_id = $2 AND x.status = 'APPROVED')
  )
) FROM plans p WHERE p.id = $1 AND $2::text IS NOT NULL
"#;

const EXISTS_SQL: &str = "SELECT id FROM plans WHERE id = $1";

pub async fn overview(pool: &PgPool, actor: &Actor, id: &str) -> Result<DetailOverview> {
    actor.require_platform(PLANS_MANAGE)?;
    let city = actor.city.code();
    let record: Option<serde_json::Value> = sqlx::query_scalar(RECORD_SQL).bind(id).bind(city).fetch_optional(pool).await?;
    let record = record.ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let counts = detail::scoped_counts(pool, &SECTIONS, id, city).await?;
    Ok(DetailOverview { record, counts })
}

pub async fn section(pool: &PgPool, actor: &Actor, id: &str, key: &str, page: PageRequest) -> Result<SectionPage> {
    actor.require_platform(PLANS_MANAGE)?;
    if key.starts_with("audit") {
        actor.require_platform(AUDIT_READ)?;
    }
    let section = detail::find(&SECTIONS, key).ok_or_else(|| Error::not_found(NOT_FOUND))?;
    let found: Option<String> = sqlx::query_scalar(EXISTS_SQL).bind(id).fetch_optional(pool).await?;
    if found.is_none() {
        return Err(Error::not_found(NOT_FOUND));
    }
    let page = page.validated()?;
    let (items, total) = detail::scoped_rows(pool, section, id, actor.city.code(), page).await?;
    Ok(SectionPage { items, total })
}
