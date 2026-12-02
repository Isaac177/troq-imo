use kernel::error::Result;
use sqlx::PgPool;

use super::scope::Scope;
use super::types::{OwnerRow, PostRow, PropertyRow};

const REVEALS: &str = "r.revealed_at";
const THREADS: &str = "t.created_at";

fn range(column: &str, timezone: usize, from: usize, to: usize) -> String {
    format!("({column} AT TIME ZONE ${timezone}::text)::date BETWEEN ${from}::date AND ${to}::date")
}

fn per_listing_totals(city: usize, from: usize, to: usize) -> String {
    format!(
        "SELECT d.listing_id,
            COALESCE(SUM(d.event_count) FILTER (WHERE d.event_type = 'IMPRESSION'), 0) AS impressions,
            COALESCE(SUM(d.event_count) FILTER (WHERE d.event_type = 'VIEW'), 0) AS views
         FROM listing_engagement_daily d
         WHERE d.city_id = ${city} AND d.day BETWEEN ${from}::date AND ${to}::date
         GROUP BY d.listing_id"
    )
}

pub async fn posts(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<PostRow>> {
    let reveals = range(REVEALS, 4, 5, 6);
    let threads = range(THREADS, 4, 5, 6);
    let sql = format!(
        "SELECT o.id AS listing_id, listing_title(o, 'en') AS title_en, listing_title(o, 'fr') AS title_fr, COALESCE(o.listing_type, '') AS offer_kind, o.status,
            COALESCE(s.impressions, 0)::bigint AS impressions, COALESCE(s.views, 0)::bigint AS views,
            (SELECT COUNT(DISTINCT v.visitor_id) FROM listing_engagement_events v
                WHERE v.listing_id = o.id AND v.event_type = 'VIEW' AND v.day BETWEEN $5::date AND $6::date)::bigint AS visitors,
            COALESCE(s.dwell, 0)::float8 AS avg_dwell_seconds,
            (SELECT COUNT(*) FROM listing_contact_reveals r WHERE r.listing_id = o.id AND {reveals})::bigint AS contacts,
            (SELECT COUNT(*) FROM listing_threads t WHERE t.listing_id = o.id AND {threads})::bigint AS inquiries
         FROM listings o
         LEFT JOIN (
            SELECT d.listing_id,
                SUM(d.event_count) FILTER (WHERE d.event_type = 'IMPRESSION') AS impressions,
                SUM(d.event_count) FILTER (WHERE d.event_type = 'VIEW') AS views,
                (SUM(d.qualified_value_sum) FILTER (WHERE d.event_type = 'DWELL'))::float8
                    / NULLIF((SUM(d.qualified_count) FILTER (WHERE d.event_type = 'DWELL'))::float8, 0) / 1000.0 AS dwell
            FROM listing_engagement_daily d
            WHERE d.city_id = $1 AND d.day BETWEEN $5::date AND $6::date
            GROUP BY d.listing_id
         ) s ON s.listing_id = o.id
         WHERE o.city_id = $1 AND ($2::text IS NULL OR o.owner_id = $2) AND ($3::text IS NULL OR o.property_id = $3) AND ($7::text IS NULL OR o.id = $7)
         ORDER BY COALESCE(s.views, 0) DESC, o.created_at DESC, o.id
         LIMIT 50"
    );
    let only_offer = if scope.property_id.is_none() { scope.offer_id } else { None };
    Ok(sqlx::query_as::<_, PostRow>(&sql)
        .bind(scope.city)
        .bind(scope.owner_id)
        .bind(scope.property_id)
        .bind(scope.timezone)
        .bind(scope.from)
        .bind(scope.to)
        .bind(only_offer)
        .fetch_all(pool)
        .await?)
}

pub async fn properties(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<PropertyRow>> {
    let reveals = range(REVEALS, 3, 4, 5);
    let threads = range(THREADS, 3, 4, 5);
    let totals = per_listing_totals(1, 4, 5);
    let sql = format!(
        "WITH eng AS ({totals}),
         per_offer AS (
            SELECT o.id, o.property_id,
                COALESCE(e.impressions, 0)::bigint AS impressions,
                COALESCE(e.views, 0)::bigint AS views,
                (SELECT COUNT(*) FROM listing_contact_reveals r WHERE r.listing_id = o.id AND {reveals})::bigint AS contacts,
                (SELECT COUNT(*) FROM listing_threads t WHERE t.listing_id = o.id AND {threads})::bigint AS inquiries
            FROM listings o LEFT JOIN eng e ON e.listing_id = o.id
            WHERE o.city_id = $1 AND ($2::text IS NULL OR o.owner_id = $2) AND ($6::text IS NULL OR o.property_id = $6)
         )
         SELECT po.property_id, COALESCE(MAX(p.\"nameEn\"), '') AS name_en, COALESCE(MAX(p.\"nameFr\"), '') AS name_fr,
                COUNT(*)::bigint AS posts, SUM(po.impressions)::bigint AS impressions, SUM(po.views)::bigint AS views,
                SUM(po.contacts)::bigint AS contacts, SUM(po.inquiries)::bigint AS inquiries
         FROM per_offer po LEFT JOIN assets p ON p.id = po.property_id
         GROUP BY po.property_id
         ORDER BY SUM(po.views) DESC, SUM(po.impressions) DESC, po.property_id
         LIMIT 10"
    );
    Ok(sqlx::query_as::<_, PropertyRow>(&sql)
        .bind(scope.city)
        .bind(scope.owner_id)
        .bind(scope.timezone)
        .bind(scope.from)
        .bind(scope.to)
        .bind(scope.property_id)
        .fetch_all(pool)
        .await?)
}

pub async fn owners(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<OwnerRow>> {
    let reveals = range(REVEALS, 2, 3, 4);
    let threads = range(THREADS, 2, 3, 4);
    let totals = per_listing_totals(1, 3, 4);
    let sql = format!(
        "WITH eng AS ({totals}),
         per_offer AS (
            SELECT o.id, o.owner_id,
                COALESCE(e.impressions, 0)::bigint AS impressions,
                COALESCE(e.views, 0)::bigint AS views,
                (SELECT COUNT(*) FROM listing_contact_reveals r WHERE r.listing_id = o.id AND {reveals})::bigint AS contacts,
                (SELECT COUNT(*) FROM listing_threads t WHERE t.listing_id = o.id AND {threads})::bigint AS inquiries
            FROM listings o LEFT JOIN eng e ON e.listing_id = o.id
            WHERE o.city_id = $1
         )
         SELECT po.owner_id, COALESCE(MAX(w.display_name), '') AS display_name, COUNT(*)::bigint AS posts,
                SUM(po.impressions)::bigint AS impressions, SUM(po.views)::bigint AS views,
                SUM(po.contacts)::bigint AS contacts, SUM(po.inquiries)::bigint AS inquiries
         FROM per_offer po LEFT JOIN owners w ON w.id = po.owner_id
         GROUP BY po.owner_id
         ORDER BY SUM(po.views) DESC, SUM(po.impressions) DESC, po.owner_id
         LIMIT 10"
    );
    Ok(sqlx::query_as::<_, OwnerRow>(&sql)
        .bind(scope.city)
        .bind(scope.timezone)
        .bind(scope.from)
        .bind(scope.to)
        .fetch_all(pool)
        .await?)
}
