use chrono::NaiveDate;
use kernel::error::Result;
use sqlx::PgPool;

use super::scope::{Scope, OFFERS, REVEAL_DAYS, THREAD_DAYS};
use super::types::LiveFacts;

pub async fn today(pool: &PgPool, timezone: &str) -> Result<NaiveDate> {
    Ok(sqlx::query_scalar::<_, NaiveDate>("SELECT (now() AT TIME ZONE $1::text)::date")
        .bind(timezone)
        .fetch_one(pool)
        .await?)
}

pub async fn contacts(pool: &PgPool, scope: &Scope<'_>) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*)::bigint FROM listing_contact_reveals r JOIN listings o ON o.id = r.listing_id WHERE {OFFERS} AND {REVEAL_DAYS}"
    );
    Ok(bound_scalar(sqlx::query_scalar::<_, i64>(&sql), scope).fetch_one(pool).await?)
}

pub async fn inquiries(pool: &PgPool, scope: &Scope<'_>) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*)::bigint FROM listing_threads t JOIN listings o ON o.id = t.listing_id WHERE {OFFERS} AND {THREAD_DAYS}"
    );
    Ok(bound_scalar(sqlx::query_scalar::<_, i64>(&sql), scope).fetch_one(pool).await?)
}

pub async fn offer_in_scope(pool: &PgPool, scope: &Scope<'_>, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM listings o WHERE o.id = $1 AND o.city_id = $2 AND ($3::text IS NULL OR o.owner_id = $3) AND ($4::text IS NULL OR o.property_id = $4))",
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
        "SELECT EXISTS (SELECT 1 FROM assets WHERE id = $1 AND \"operatorId\" = $2)",
    )
    .bind(property_id)
    .bind(owner_id)
    .fetch_one(pool)
    .await?)
}

pub async fn offer_owner(pool: &PgPool, offer_id: &str) -> Result<Option<(String, Option<String>, String)>> {
    Ok(sqlx::query_as::<_, (String, Option<String>, String)>("SELECT owner_id, property_id, city_id FROM listings WHERE id = $1")
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn live_facts(pool: &PgPool, scope: &Scope<'_>) -> Result<LiveFacts> {
    let sql = format!(
        "SELECT COUNT(*)::bigint AS live_count, COALESCE(MIN(f.photos), 0)::bigint AS min_photos,
                COALESCE(MIN(f.days_left), -1)::float8 AS days_left, COALESCE(MIN(f.description), 0)::bigint AS min_description
         FROM (
            SELECT (SELECT COUNT(*) FROM listing_media m WHERE m.listing_id = o.id AND m.status = 'READY')::bigint AS photos,
                (EXTRACT(EPOCH FROM (o.expires_at - now())) / 86400.0)::float8 AS days_left,
                LENGTH(listing_description(o, 'en'))::bigint AS description
            FROM listings o WHERE {OFFERS} AND o.status = 'LIVE'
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

pub(super) fn bound<'q, T>(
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

pub(super) fn bound_scalar<'q, T>(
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
