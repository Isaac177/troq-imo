use chrono::NaiveDate;
use kernel::error::Result;
use sqlx::PgPool;

use super::scope::{Scope, ENGAGEMENT_DAYS, OFFERS, REVEAL_DAYS, THREAD_DAYS};
use super::types::{AnalyticsBucket, LiveFacts, OwnerRow, PostRow, PropertyRow, SessionTotals};

pub async fn today(pool: &PgPool, timezone: &str) -> Result<NaiveDate> {
    Ok(sqlx::query_scalar::<_, NaiveDate>("SELECT (now() AT TIME ZONE $1::text)::date")
        .bind(timezone)
        .fetch_one(pool)
        .await?)
}

pub async fn sessions(pool: &PgPool, scope: &Scope<'_>) -> Result<SessionTotals> {
    let sql = format!(
        "WITH s AS (
            SELECT e.offer_id, e.session_id, e.visitor_id,
                BOOL_OR(e.event_type = 'IMPRESSION') AS impressed,
                BOOL_OR(e.event_type = 'VIEW') AS viewed,
                MAX(e.value) FILTER (WHERE e.event_type = 'DWELL') AS dwell_ms,
                MAX(e.value) FILTER (WHERE e.event_type = 'GALLERY') AS photos,
                MAX(e.value) FILTER (WHERE e.event_type = 'SCROLL') AS depth,
                BOOL_OR(e.event_type = 'SHARE') AS shared
            FROM offer_engagement e JOIN offers o ON o.id = e.offer_id
            WHERE {OFFERS} AND {ENGAGEMENT_DAYS}
            GROUP BY e.offer_id, e.session_id, e.visitor_id
        )
        SELECT
            COUNT(*) FILTER (WHERE impressed)::bigint AS impressions,
            COUNT(*) FILTER (WHERE viewed)::bigint AS views,
            COUNT(*) FILTER (WHERE impressed AND viewed)::bigint AS clicked,
            COUNT(DISTINCT visitor_id) FILTER (WHERE viewed)::bigint AS visitors,
            COUNT(*) FILTER (WHERE viewed AND (COALESCE(dwell_ms, 0) >= 15000 OR COALESCE(photos, 0) >= 3 OR COALESCE(depth, 0) >= 75))::bigint AS engaged,
            COUNT(*) FILTER (WHERE viewed AND COALESCE(dwell_ms, 0) < 10000 AND COALESCE(depth, 0) < 50 AND COALESCE(photos, 0) < 2)::bigint AS bounced,
            (COALESCE(AVG(dwell_ms) FILTER (WHERE viewed AND dwell_ms >= 1000), 0) / 1000.0)::float8 AS avg_dwell_seconds,
            COALESCE(AVG(depth) FILTER (WHERE viewed AND depth IS NOT NULL), 0)::float8 AS avg_depth,
            COALESCE(AVG(photos) FILTER (WHERE viewed AND photos IS NOT NULL), 0)::float8 AS avg_photos,
            COUNT(*) FILTER (WHERE shared)::bigint AS shares
        FROM s"
    );
    Ok(bound(sqlx::query_as::<_, SessionTotals>(&sql), scope).fetch_one(pool).await?)
}

pub async fn returning(pool: &PgPool, scope: &Scope<'_>) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*)::bigint FROM (
            SELECT e.visitor_id FROM offer_engagement e JOIN offers o ON o.id = e.offer_id
            WHERE {OFFERS} AND {ENGAGEMENT_DAYS} AND e.event_type = 'VIEW'
            GROUP BY e.visitor_id
            HAVING COUNT(DISTINCT (e.created_at AT TIME ZONE $5::text)::date) > 1
        ) r"
    );
    Ok(bound_scalar(sqlx::query_scalar::<_, i64>(&sql), scope).fetch_one(pool).await?)
}

pub async fn contacts(pool: &PgPool, scope: &Scope<'_>) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*)::bigint FROM offer_contact_reveals r JOIN offers o ON o.id = r.offer_id WHERE {OFFERS} AND {REVEAL_DAYS}"
    );
    Ok(bound_scalar(sqlx::query_scalar::<_, i64>(&sql), scope).fetch_one(pool).await?)
}

pub async fn inquiries(pool: &PgPool, scope: &Scope<'_>) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*)::bigint FROM offer_threads t JOIN offers o ON o.id = t.offer_id WHERE {OFFERS} AND {THREAD_DAYS}"
    );
    Ok(bound_scalar(sqlx::query_scalar::<_, i64>(&sql), scope).fetch_one(pool).await?)
}

pub async fn series(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<(String, i64, i64, i64, i64)>> {
    let sql = format!(
        "SELECT to_char(d.day, 'YYYY-MM-DD'), COALESCE(v.impressions, 0)::bigint, COALESCE(v.views, 0)::bigint,
                COALESCE(c.total, 0)::bigint, COALESCE(q.total, 0)::bigint
         FROM (SELECT g.day::date AS day FROM generate_series($6::date::timestamp, $7::date::timestamp, interval '1 day') AS g(day)) d
         LEFT JOIN (
            SELECT (e.created_at AT TIME ZONE $5::text)::date AS day,
                COUNT(*) FILTER (WHERE e.event_type = 'IMPRESSION') AS impressions,
                COUNT(*) FILTER (WHERE e.event_type = 'VIEW') AS views
            FROM offer_engagement e JOIN offers o ON o.id = e.offer_id
            WHERE {OFFERS} AND {ENGAGEMENT_DAYS} GROUP BY 1
         ) v ON v.day = d.day
         LEFT JOIN (
            SELECT (r.revealed_at AT TIME ZONE $5::text)::date AS day, COUNT(*) AS total
            FROM offer_contact_reveals r JOIN offers o ON o.id = r.offer_id
            WHERE {OFFERS} AND {REVEAL_DAYS} GROUP BY 1
         ) c ON c.day = d.day
         LEFT JOIN (
            SELECT (t.created_at AT TIME ZONE $5::text)::date AS day, COUNT(*) AS total
            FROM offer_threads t JOIN offers o ON o.id = t.offer_id
            WHERE {OFFERS} AND {THREAD_DAYS} GROUP BY 1
         ) q ON q.day = d.day
         ORDER BY d.day"
    );
    Ok(bound(sqlx::query_as::<_, (String, i64, i64, i64, i64)>(&sql), scope).fetch_all(pool).await?)
}

pub async fn views_by(pool: &PgPool, scope: &Scope<'_>, expression: &str) -> Result<Vec<AnalyticsBucket>> {
    let sql = format!(
        "SELECT {expression} AS key, COUNT(*)::bigint AS count
         FROM offer_engagement e JOIN offers o ON o.id = e.offer_id
         WHERE {OFFERS} AND {ENGAGEMENT_DAYS} AND e.event_type = 'VIEW'
         GROUP BY 1 ORDER BY 2 DESC, 1"
    );
    let rows = bound(sqlx::query_as::<_, (String, i64)>(&sql), scope).fetch_all(pool).await?;
    Ok(rows.into_iter().map(|(key, count)| AnalyticsBucket { key, count }).collect())
}

pub async fn posts(pool: &PgPool, scope: &Scope<'_>) -> Result<Vec<PostRow>> {
    const ENGAGEMENT: &str = "(e.created_at AT TIME ZONE $4::text)::date BETWEEN $5::date AND $6::date";
    const REVEALS: &str = "(r.revealed_at AT TIME ZONE $4::text)::date BETWEEN $5::date AND $6::date";
    const THREADS: &str = "(t.created_at AT TIME ZONE $4::text)::date BETWEEN $5::date AND $6::date";
    let sql = format!(
        "SELECT o.id AS offer_id, o.title_en, o.title_fr, o.offer_kind, o.status,
            COALESCE(s.impressions, 0)::bigint AS impressions, COALESCE(s.views, 0)::bigint AS views,
            COALESCE(s.visitors, 0)::bigint AS visitors, COALESCE(s.dwell, 0)::float8 AS avg_dwell_seconds,
            (SELECT COUNT(*) FROM offer_contact_reveals r WHERE r.offer_id = o.id AND {REVEALS})::bigint AS contacts,
            (SELECT COUNT(*) FROM offer_threads t WHERE t.offer_id = o.id AND {THREADS})::bigint AS inquiries
         FROM offers o
         LEFT JOIN (
            SELECT e.offer_id,
                COUNT(*) FILTER (WHERE e.event_type = 'IMPRESSION') AS impressions,
                COUNT(*) FILTER (WHERE e.event_type = 'VIEW') AS views,
                COUNT(DISTINCT e.visitor_id) FILTER (WHERE e.event_type = 'VIEW') AS visitors,
                COALESCE(AVG(e.value) FILTER (WHERE e.event_type = 'DWELL' AND e.value >= 1000), 0) / 1000.0 AS dwell
            FROM offer_engagement e WHERE {ENGAGEMENT} GROUP BY e.offer_id
         ) s ON s.offer_id = o.id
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
    const ENGAGEMENT: &str = "(e.created_at AT TIME ZONE $3::text)::date BETWEEN $4::date AND $5::date";
    const REVEALS: &str = "(r.revealed_at AT TIME ZONE $3::text)::date BETWEEN $4::date AND $5::date";
    const THREADS: &str = "(t.created_at AT TIME ZONE $3::text)::date BETWEEN $4::date AND $5::date";
    let sql = format!(
        "WITH per_offer AS (
            SELECT o.id, o.property_id,
                (SELECT COUNT(*) FROM offer_engagement e WHERE e.offer_id = o.id AND e.event_type = 'IMPRESSION' AND {ENGAGEMENT})::bigint AS impressions,
                (SELECT COUNT(*) FROM offer_engagement e WHERE e.offer_id = o.id AND e.event_type = 'VIEW' AND {ENGAGEMENT})::bigint AS views,
                (SELECT COUNT(*) FROM offer_contact_reveals r WHERE r.offer_id = o.id AND {REVEALS})::bigint AS contacts,
                (SELECT COUNT(*) FROM offer_threads t WHERE t.offer_id = o.id AND {THREADS})::bigint AS inquiries
            FROM offers o WHERE o.city_id = $1 AND ($2::text IS NULL OR o.owner_id = $2) AND ($6::text IS NULL OR o.property_id = $6)
         )
         SELECT po.property_id, COALESCE(MAX(p.\"nameEn\"), '') AS name_en, COALESCE(MAX(p.\"nameFr\"), '') AS name_fr,
                COUNT(*)::bigint AS posts, SUM(po.impressions)::bigint AS impressions, SUM(po.views)::bigint AS views,
                SUM(po.contacts)::bigint AS contacts, SUM(po.inquiries)::bigint AS inquiries
         FROM per_offer po LEFT JOIN stay_properties p ON p.id = po.property_id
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
    const ENGAGEMENT: &str = "(e.created_at AT TIME ZONE $2::text)::date BETWEEN $3::date AND $4::date";
    const REVEALS: &str = "(r.revealed_at AT TIME ZONE $2::text)::date BETWEEN $3::date AND $4::date";
    const THREADS: &str = "(t.created_at AT TIME ZONE $2::text)::date BETWEEN $3::date AND $4::date";
    let sql = format!(
        "WITH per_offer AS (
            SELECT o.id, o.owner_id,
                (SELECT COUNT(*) FROM offer_engagement e WHERE e.offer_id = o.id AND e.event_type = 'IMPRESSION' AND {ENGAGEMENT})::bigint AS impressions,
                (SELECT COUNT(*) FROM offer_engagement e WHERE e.offer_id = o.id AND e.event_type = 'VIEW' AND {ENGAGEMENT})::bigint AS views,
                (SELECT COUNT(*) FROM offer_contact_reveals r WHERE r.offer_id = o.id AND {REVEALS})::bigint AS contacts,
                (SELECT COUNT(*) FROM offer_threads t WHERE t.offer_id = o.id AND {THREADS})::bigint AS inquiries
            FROM offers o WHERE o.city_id = $1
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

pub async fn offer_in_scope(pool: &PgPool, scope: &Scope<'_>, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM offers o WHERE o.id = $1 AND o.city_id = $2 AND ($3::text IS NULL OR o.owner_id = $3) AND ($4::text IS NULL OR o.property_id = $4))",
    )
    .bind(offer_id)
    .bind(scope.city)
    .bind(scope.owner_id)
    .bind(scope.property_id)
    .fetch_one(pool)
    .await?)
}

pub async fn property_in_owner(pool: &PgPool, owner_id: &str, property_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM stay_properties WHERE id = $1 AND \"operatorId\" = $2)",
    )
    .bind(property_id)
    .bind(owner_id)
    .fetch_one(pool)
    .await?)
}

pub async fn offer_owner(pool: &PgPool, offer_id: &str) -> Result<Option<(String, Option<String>, String)>> {
    Ok(sqlx::query_as::<_, (String, Option<String>, String)>("SELECT owner_id, property_id, city_id FROM offers WHERE id = $1")
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn live_facts(pool: &PgPool, scope: &Scope<'_>) -> Result<LiveFacts> {
    let sql = format!(
        "SELECT COUNT(*)::bigint AS live_count, COALESCE(MIN(f.photos), 0)::bigint AS min_photos,
                COALESCE(MIN(f.days_left), -1)::float8 AS days_left, COALESCE(MIN(f.description), 0)::bigint AS min_description
         FROM (
            SELECT (SELECT COUNT(*) FROM offer_media m WHERE m.offer_id = o.id AND m.status = 'READY')::bigint AS photos,
                (EXTRACT(EPOCH FROM (o.expires_at - now())) / 86400.0)::float8 AS days_left,
                LENGTH(o.description_en)::bigint AS description
            FROM offers o WHERE {OFFERS} AND o.status = 'LIVE'
         ) f"
    );
    Ok(sqlx::query_as::<_, LiveFacts>(&sql)
        .bind(scope.city)
        .bind(scope.owner_id)
        .bind(scope.property_id)
        .bind(scope.offer_id)
        .fetch_one(pool)
        .await?)
}

fn bound<'q, T>(
    query: sqlx::query::QueryAs<'q, sqlx::Postgres, T, sqlx::postgres::PgArguments>,
    scope: &'q Scope<'q>,
) -> sqlx::query::QueryAs<'q, sqlx::Postgres, T, sqlx::postgres::PgArguments> {
    query
        .bind(scope.city)
        .bind(scope.owner_id)
        .bind(scope.property_id)
        .bind(scope.offer_id)
        .bind(scope.timezone)
        .bind(scope.from)
        .bind(scope.to)
}

fn bound_scalar<'q, T>(
    query: sqlx::query::QueryScalar<'q, sqlx::Postgres, T, sqlx::postgres::PgArguments>,
    scope: &'q Scope<'q>,
) -> sqlx::query::QueryScalar<'q, sqlx::Postgres, T, sqlx::postgres::PgArguments> {
    query
        .bind(scope.city)
        .bind(scope.owner_id)
        .bind(scope.property_id)
        .bind(scope.offer_id)
        .bind(scope.timezone)
        .bind(scope.from)
        .bind(scope.to)
}
