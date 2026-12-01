use chrono::Duration;
use kernel::error::{Error, ErrorCode, Result};
use sqlx::PgPool;

use super::queries;
use super::scope::Scope;
use super::tips::{self, TipInput};
use super::types::{AnalyticsBucket, AnalyticsDay, AnalyticsOwner, AnalyticsPost, AnalyticsProperty, AnalyticsTotals, AnalyticsView};

pub const ANALYTICS_INVALID_RANGE: ErrorCode = ErrorCode::new("ANALYTICS_INVALID_RANGE");
pub const ANALYTICS_POST_NOT_FOUND: ErrorCode = ErrorCode::new("ANALYTICS_POST_NOT_FOUND");

const RANGES: [u32; 4] = [7, 14, 30, 90];
const SOURCE: &str = "COALESCE(e.source, 'DIRECT')";
const DEVICE: &str = "COALESCE(e.device, 'DESKTOP')";
const HOUR: &str = "(EXTRACT(HOUR FROM e.created_at AT TIME ZONE $5::text))::int::text";
const WEEKDAY: &str = "(EXTRACT(ISODOW FROM e.created_at AT TIME ZONE $5::text))::int::text";

pub struct Target<'a> {
    pub city: &'a str,
    pub timezone: &'a str,
    pub owner_id: Option<&'a str>,
    pub property_id: Option<&'a str>,
    pub offer_id: Option<&'a str>,
}

async fn totals(pool: &PgPool, scope: &Scope<'_>) -> Result<AnalyticsTotals> {
    let base = queries::sessions(pool, scope).await?;
    Ok(AnalyticsTotals {
        impressions: base.impressions,
        views: base.views,
        clicked: base.clicked,
        visitors: base.visitors,
        returning_visitors: queries::returning(pool, scope).await?,
        engaged: base.engaged,
        bounced: base.bounced,
        avg_dwell_seconds: base.avg_dwell_seconds,
        avg_scroll_depth: base.avg_depth,
        avg_photos_seen: base.avg_photos,
        shares: base.shares,
        contacts: queries::contacts(pool, scope).await?,
        inquiries: queries::inquiries(pool, scope).await?,
    })
}

fn by_number(mut buckets: Vec<AnalyticsBucket>) -> Vec<AnalyticsBucket> {
    buckets.sort_by_key(|bucket| bucket.key.parse::<i32>().unwrap_or(0));
    buckets
}

pub async fn build(pool: &PgPool, target: Target<'_>, days: Option<u32>) -> Result<AnalyticsView> {
    let days = days.unwrap_or(30);
    if !RANGES.contains(&days) {
        return Err(Error::bad_request(ANALYTICS_INVALID_RANGE));
    }
    let to = queries::today(pool, target.timezone).await?;
    let from = to - Duration::days(i64::from(days) - 1);
    let previous_to = from - Duration::days(1);
    let previous_from = previous_to - Duration::days(i64::from(days) - 1);
    let offer_id = target.offer_id.map(str::trim).filter(|value| !value.is_empty());
    let current = Scope { city: target.city, owner_id: target.owner_id, property_id: target.property_id, offer_id, timezone: target.timezone, from, to };
    let earlier = Scope { from: previous_from, to: previous_to, ..current };
    if let Some(id) = offer_id {
        if !queries::offer_in_scope(pool, &current, id).await? {
            return Err(Error::not_found(ANALYTICS_POST_NOT_FOUND));
        }
    }

    let posts = queries::posts(pool, &current).await?;
    let owners = if target.owner_id.is_none() && target.property_id.is_none() && offer_id.is_none() { queries::owners(pool, &current).await? } else { Vec::new() };
    let properties = if target.property_id.is_none() && offer_id.is_none() { queries::properties(pool, &current).await? } else { Vec::new() };
    let current_totals = totals(pool, &current).await?;
    let previous_totals = totals(pool, &earlier).await?;
    let devices = queries::views_by(pool, &current, DEVICE).await?;
    let hours = by_number(queries::views_by(pool, &current, HOUR).await?);
    let weekdays = by_number(queries::views_by(pool, &current, WEEKDAY).await?);
    let sources = queries::views_by(pool, &current, SOURCE).await?;
    let live = queries::live_facts(pool, &current).await?;
    let series = queries::series(pool, &current)
        .await?
        .into_iter()
        .map(|(day, impressions, views, contacts, inquiries)| AnalyticsDay { day, impressions, views, contacts, inquiries })
        .collect();
    let tips = tips::build(&TipInput { current: &current_totals, previous: &previous_totals, devices: &devices, hours: &hours, live: &live });

    Ok(AnalyticsView {
        days,
        timezone: target.timezone.to_string(),
        from: from.to_string(),
        to: to.to_string(),
        owner_id: target.owner_id.map(str::to_string),
        property_id: target.property_id.map(str::to_string),
        offer_id: offer_id.map(str::to_string),
        owners: owners
            .into_iter()
            .map(|row| AnalyticsOwner {
                owner_id: row.owner_id,
                display_name: row.display_name,
                posts: row.posts,
                impressions: row.impressions,
                views: row.views,
                contacts: row.contacts,
                inquiries: row.inquiries,
            })
            .collect(),
        properties: properties
            .into_iter()
            .map(|row| AnalyticsProperty {
                property_id: row.property_id,
                name_en: row.name_en,
                name_fr: row.name_fr,
                posts: row.posts,
                impressions: row.impressions,
                views: row.views,
                contacts: row.contacts,
                inquiries: row.inquiries,
            })
            .collect(),
        posts: posts
            .into_iter()
            .map(|row| AnalyticsPost {
                offer_id: row.offer_id,
                title_en: row.title_en,
                title_fr: row.title_fr,
                offer_kind: row.offer_kind,
                status: row.status,
                impressions: row.impressions,
                views: row.views,
                visitors: row.visitors,
                avg_dwell_seconds: row.avg_dwell_seconds,
                contacts: row.contacts,
                inquiries: row.inquiries,
            })
            .collect(),
        current: current_totals,
        previous: previous_totals,
        series,
        sources,
        devices,
        hours,
        weekdays,
        tips,
    })
}
