use kernel::error::Result;
use sqlx::PgPool;

use super::queries::{bound, bound_scalar};
use super::scope::{Scope, ENGAGEMENT_DAYS, EVENT_DAYS, OFFERS, REVEAL_DAYS, THREAD_DAYS};
use super::types::{AnalyticsBucket, SessionTotals};

pub async fn sessions(pool: &PgPool, scope: &Scope<'_>) -> Result<SessionTotals> {
    let sql = format!(
        "SELECT
            COALESCE(SUM(d.event_count) FILTER (WHERE d.event_type = 'IMPRESSION'), 0)::bigint AS impressions,
            COALESCE(SUM(d.event_count) FILTER (WHERE d.event_type = 'VIEW'), 0)::bigint AS views,
            COALESCE(SUM(d.clicked_count) FILTER (WHERE d.event_type = 'VIEW'), 0)::bigint AS clicked,
            (SELECT COUNT(DISTINCT e.visitor_id) FROM listing_engagement_events e JOIN listings o ON o.id = e.listing_id
                WHERE {OFFERS} AND {EVENT_DAYS} AND e.event_type = 'VIEW')::bigint AS visitors,
            COALESCE(SUM(d.engaged_count) FILTER (WHERE d.event_type = 'VIEW'), 0)::bigint AS engaged,
            COALESCE(SUM(d.bounced_count) FILTER (WHERE d.event_type = 'VIEW'), 0)::bigint AS bounced,
            COALESCE((SUM(d.qualified_value_sum) FILTER (WHERE d.event_type = 'DWELL'))::float8
                / NULLIF((SUM(d.qualified_count) FILTER (WHERE d.event_type = 'DWELL'))::float8, 0) / 1000.0, 0)::float8 AS avg_dwell_seconds,
            COALESCE((SUM(d.value_sum) FILTER (WHERE d.event_type = 'SCROLL'))::float8
                / NULLIF((SUM(d.event_count) FILTER (WHERE d.event_type = 'SCROLL'))::float8, 0), 0)::float8 AS avg_depth,
            COALESCE((SUM(d.value_sum) FILTER (WHERE d.event_type = 'GALLERY'))::float8
                / NULLIF((SUM(d.event_count) FILTER (WHERE d.event_type = 'GALLERY'))::float8, 0), 0)::float8 AS avg_photos,
            COALESCE(SUM(d.event_count) FILTER (WHERE d.event_type = 'SHARE'), 0)::bigint AS shares
         FROM listing_engagement_daily d JOIN listings o ON o.id = d.listing_id
         WHERE {OFFERS} AND {ENGAGEMENT_DAYS}"
    );
    Ok(bound(sqlx::query_as::<_, SessionTotals>(&sql), scope).fetch_one(pool).await?)
}

pub async fn returning(pool: &PgPool, scope: &Scope<'_>) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*)::bigint FROM (
            SELECT e.visitor_id FROM listing_engagement_events e JOIN listings o ON o.id = e.listing_id
            WHERE {OFFERS} AND {EVENT_DAYS} AND e.event_type = 'VIEW'
            GROUP BY e.visitor_id
            HAVING COUNT(DISTINCT e.day) > 1
        ) r"
    );
    Ok(bound_scalar(sqlx::query_scalar::<_, i64>(&sql), scope).fetch_one(pool).await?)
}

pub async fn series(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<(String, i64, i64, i64, i64)>> {
    let sql = format!(
        "SELECT to_char(g.day, 'YYYY-MM-DD'), COALESCE(v.impressions, 0)::bigint, COALESCE(v.views, 0)::bigint,
                COALESCE(c.total, 0)::bigint, COALESCE(q.total, 0)::bigint
         FROM (SELECT s.day::date AS day FROM generate_series($6::date::timestamp, $7::date::timestamp, interval '1 day') AS s(day)) g
         LEFT JOIN (
            SELECT d.day,
                SUM(d.event_count) FILTER (WHERE d.event_type = 'IMPRESSION') AS impressions,
                SUM(d.event_count) FILTER (WHERE d.event_type = 'VIEW') AS views
            FROM listing_engagement_daily d JOIN listings o ON o.id = d.listing_id
            WHERE {OFFERS} AND {ENGAGEMENT_DAYS} AND d.event_type IN ('IMPRESSION', 'VIEW') GROUP BY d.day
         ) v ON v.day = g.day
         LEFT JOIN (
            SELECT (r.revealed_at AT TIME ZONE $5::text)::date AS day, COUNT(*) AS total
            FROM listing_contact_reveals r JOIN listings o ON o.id = r.listing_id
            WHERE {OFFERS} AND {REVEAL_DAYS} GROUP BY 1
         ) c ON c.day = g.day
         LEFT JOIN (
            SELECT (t.created_at AT TIME ZONE $5::text)::date AS day, COUNT(*) AS total
            FROM listing_threads t JOIN listings o ON o.id = t.listing_id
            WHERE {OFFERS} AND {THREAD_DAYS} GROUP BY 1
         ) q ON q.day = g.day
         ORDER BY g.day"
    );
    Ok(bound(sqlx::query_as::<_, (String, i64, i64, i64, i64)>(&sql), scope).fetch_all(pool).await?)
}

async fn buckets(pool: &PgPool, scope: &Scope<'_>, sql: &str) -> Result<Vec<AnalyticsBucket>> {
    let rows = bound(sqlx::query_as::<_, (String, i64)>(sql), scope).fetch_all(pool).await?;
    Ok(rows.into_iter().map(|(key, count)| AnalyticsBucket { key, count }).collect())
}

pub async fn views_by_device(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<AnalyticsBucket>> {
    let sql = format!(
        "SELECT t.key, t.total::bigint FROM (
            SELECT COALESCE(SUM(d.device_mobile), 0) AS mobile, COALESCE(SUM(d.device_tablet), 0) AS tablet, COALESCE(SUM(d.device_desktop), 0) AS desktop
            FROM listing_engagement_daily d JOIN listings o ON o.id = d.listing_id
            WHERE {OFFERS} AND {ENGAGEMENT_DAYS} AND d.event_type = 'VIEW'
         ) s
         CROSS JOIN LATERAL (VALUES ('MOBILE', s.mobile), ('TABLET', s.tablet), ('DESKTOP', s.desktop)) AS t(key, total)
         WHERE t.total > 0 ORDER BY t.total DESC, t.key"
    );
    buckets(pool, scope, &sql).await
}

pub async fn views_by_source(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<AnalyticsBucket>> {
    let sql = format!(
        "SELECT t.key, t.total::bigint FROM (
            SELECT COALESCE(SUM(d.source_search), 0) AS search, COALESCE(SUM(d.source_direct), 0) AS direct,
                COALESCE(SUM(d.source_share), 0) AS share, COALESCE(SUM(d.source_social), 0) AS social,
                COALESCE(SUM(d.source_external), 0) AS external
            FROM listing_engagement_daily d JOIN listings o ON o.id = d.listing_id
            WHERE {OFFERS} AND {ENGAGEMENT_DAYS} AND d.event_type = 'VIEW'
         ) s
         CROSS JOIN LATERAL (VALUES ('SEARCH', s.search), ('DIRECT', s.direct), ('SHARE', s.share), ('SOCIAL', s.social), ('EXTERNAL', s.external)) AS t(key, total)
         WHERE t.total > 0 ORDER BY t.total DESC, t.key"
    );
    buckets(pool, scope, &sql).await
}

pub async fn views_by_hour(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<AnalyticsBucket>> {
    let sql = format!(
        "SELECT h.hour::int::text AS key, SUM(h.views)::bigint AS count
         FROM listing_engagement_hourly h JOIN listings o ON o.id = h.listing_id
         WHERE {OFFERS} AND h.day BETWEEN $6::date AND $7::date
         GROUP BY 1 HAVING SUM(h.views) > 0 ORDER BY 2 DESC, 1"
    );
    buckets(pool, scope, &sql).await
}

pub async fn views_by_weekday(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<AnalyticsBucket>> {
    let sql = format!(
        "SELECT EXTRACT(ISODOW FROM d.day)::int::text AS key, SUM(d.event_count)::bigint AS count
         FROM listing_engagement_daily d JOIN listings o ON o.id = d.listing_id
         WHERE {OFFERS} AND {ENGAGEMENT_DAYS} AND d.event_type = 'VIEW'
         GROUP BY 1 HAVING SUM(d.event_count) > 0 ORDER BY 2 DESC, 1"
    );
    buckets(pool, scope, &sql).await
}
