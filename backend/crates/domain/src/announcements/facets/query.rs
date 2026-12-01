use kernel::city::City;
use kernel::error::Result;
use sqlx::postgres::PgRow;
use sqlx::{PgPool, Postgres, QueryBuilder, Row};

use super::super::query_public::FROM_SQL;
use super::dimension::{self as col, Dim};
use super::filter_set::FilterSet;
use super::filter_sql::push;

const BUCKETS: usize = 10;

pub struct RangeStats {
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub buckets: Vec<(f64, f64, i64)>,
}

fn start(select: &str, city: City) -> QueryBuilder<'static, Postgres> {
    let mut builder = QueryBuilder::<Postgres>::new(format!("{select}{FROM_SQL}"));
    builder.push_bind(city.code());
    builder
}

pub async fn total(pool: &PgPool, city: City, filters: &FilterSet) -> Result<i64> {
    let mut builder = start("SELECT COUNT(*)::bigint", city);
    push(&mut builder, filters, None);
    Ok(builder.build_query_scalar().fetch_one(pool).await?)
}

pub async fn terms(pool: &PgPool, city: City, filters: &FilterSet, dim: Dim, expression: &str) -> Result<Vec<(String, i64)>> {
    let mut builder = start(&format!("SELECT ({expression})::text AS term, COUNT(*)::bigint AS total"), city);
    push(&mut builder, filters, Some(dim));
    builder.push(format!(" AND ({expression}) IS NOT NULL AND ({expression})::text <> '' GROUP BY ({expression})::text ORDER BY total DESC, term"));
    Ok(builder.build_query_as::<(String, i64)>().fetch_all(pool).await?)
}

pub async fn counts(pool: &PgPool, city: City, filters: &FilterSet, dim: Dim, predicates: Vec<String>) -> Result<Vec<i64>> {
    let columns: Vec<String> = predicates
        .iter()
        .map(|predicate| format!("COUNT(*) FILTER (WHERE {predicate})::bigint"))
        .collect();
    let mut builder = start(&format!("SELECT {}", columns.join(", ")), city);
    push(&mut builder, filters, Some(dim));
    let row: PgRow = builder.build().fetch_one(pool).await?;
    let mut out = Vec::with_capacity(predicates.len());
    for index in 0..predicates.len() {
        out.push(row.try_get::<i64, _>(index)?);
    }
    Ok(out)
}

pub async fn thresholds(pool: &PgPool, city: City, filters: &FilterSet, dim: Dim, expression: &str, steps: &[i32]) -> Result<Vec<i64>> {
    let predicates: Vec<String> = steps.iter().map(|step| format!("{expression} >= {step}")).collect();
    counts(pool, city, filters, dim, predicates).await
}

pub async fn posted(pool: &PgPool, city: City, filters: &FilterSet, steps: &[i32]) -> Result<Vec<i64>> {
    let predicates: Vec<String> = steps
        .iter()
        .map(|days| format!("o.published_at >= now() - interval '{days} day'"))
        .collect();
    counts(pool, city, filters, Dim::PostedWithin, predicates).await
}

pub async fn range(pool: &PgPool, city: City, filters: &FilterSet, dim: Dim, expression: &str, scale: f64) -> Result<RangeStats> {
    let value = format!("({expression})::float8");
    let mut bounds = start(&format!("SELECT MIN({value}), MAX({value})"), city);
    push(&mut bounds, filters, Some(dim));
    let (min, max): (Option<f64>, Option<f64>) = bounds.build_query_as().fetch_one(pool).await?;
    let (Some(low), Some(high)) = (min, max) else {
        return Ok(RangeStats { min: None, max: None, buckets: Vec::new() });
    };
    if high <= low {
        return Ok(RangeStats { min: Some(low / scale), max: Some(high / scale), buckets: Vec::new() });
    }
    let width = (high - low) / BUCKETS as f64;
    let last = (BUCKETS - 1) as i32;
    let mut builder = QueryBuilder::<Postgres>::new(format!("SELECT LEAST(FLOOR((({value}) - "));
    builder.push_bind(low).push(") / ").push_bind(width).push(format!(")::int, {last}) AS bucket, COUNT(*)::bigint AS total{FROM_SQL}"));
    builder.push_bind(city.code());
    push(&mut builder, filters, Some(dim));
    builder.push(format!(" AND {expression} IS NOT NULL GROUP BY bucket ORDER BY bucket"));
    let rows: Vec<(i32, i64)> = builder.build_query_as().fetch_all(pool).await?;
    let mut buckets = Vec::with_capacity(BUCKETS);
    for index in 0..BUCKETS {
        let count = rows.iter().find(|(bucket, _)| *bucket == index as i32).map_or(0, |(_, total)| *total);
        let from = low + width * index as f64;
        buckets.push((from / scale, (from + width) / scale, count));
    }
    Ok(RangeStats { min: Some(low / scale), max: Some(high / scale), buckets })
}

pub async fn amenity_counts(pool: &PgPool, city: City, filters: &FilterSet) -> Result<Vec<(String, i64)>> {
    let source = col::AMENITIES;
    let mut builder = QueryBuilder::<Postgres>::new(format!(
        "SELECT s.code AS term, COUNT(*)::bigint AS total FROM (SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof({source}) = 'array' THEN {source} ELSE '[]'::jsonb END) AS code{FROM_SQL}"
    ));
    builder.push_bind(city.code());
    push(&mut builder, filters, None);
    builder.push(") s GROUP BY s.code ORDER BY total DESC, s.code");
    Ok(builder.build_query_as::<(String, i64)>().fetch_all(pool).await?)
}
