use kernel::error::Result;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::filter_sql::{push_money_scope, push_where, Skip, FROM_SQL};
use super::types::{FacetBucket, SearchQuery};
use crate::catalog::schema::AttributeSpec;
use crate::catalog::vocab::{Filterable, ValueType};

const BUCKETS: i32 = 12;

pub fn wanted(spec: &AttributeSpec) -> bool {
    spec.filterable == Filterable::Range && matches!(spec.value_type, ValueType::Decimal | ValueType::MoneyCdf | ValueType::RangeMoneyCdf)
}

fn assemble(low: f64, high: f64, counted: Vec<(i32, i64)>) -> Vec<FacetBucket> {
    if high <= low {
        return Vec::new();
    }
    let width = (high - low) / f64::from(BUCKETS);
    let mut buckets: Vec<FacetBucket> = (0..BUCKETS)
        .map(|index| FacetBucket { from: low + width * f64::from(index), to: low + width * f64::from(index + 1), count: 0 })
        .collect();
    for (position, count) in counted {
        let index = (position.clamp(1, BUCKETS) - 1) as usize;
        buckets[index].count += count;
    }
    buckets
}

pub async fn price(pool: &PgPool, query: &SearchQuery, low: f64, high: f64) -> Result<Vec<FacetBucket>> {
    if high <= low {
        return Ok(Vec::new());
    }
    let column = query.price_column();
    let mut builder = QueryBuilder::<Postgres>::new(format!("SELECT width_bucket({column}::float8 / 100.0, "));
    builder.push_bind(low).push(", ").push_bind(high).push(", ").push_bind(BUCKETS).push(")::int4 AS bucket, COUNT(*)::bigint");
    builder.push(FROM_SQL);
    push_where(&mut builder, query, Skip::Price);
    builder.push(format!(" AND {column} IS NOT NULL GROUP BY bucket"));
    let counted: Vec<(i32, i64)> = builder.build_query_as().fetch_all(pool).await?;
    Ok(assemble(low, high, counted))
}

pub async fn attribute(pool: &PgPool, query: &SearchQuery, key: &str, low: f64, high: f64) -> Result<Vec<FacetBucket>> {
    if high <= low {
        return Ok(Vec::new());
    }
    let mut builder = QueryBuilder::<Postgres>::new("SELECT width_bucket(i.value_number::float8, ");
    builder.push_bind(low).push(", ").push_bind(high).push(", ").push_bind(BUCKETS).push(")::int4 AS bucket, COUNT(*)::bigint");
    builder.push(FROM_SQL).push(" JOIN listing_attribute_index i ON i.listing_id = ls.listing_id");
    push_where(&mut builder, query, Skip::Attribute(key));
    push_money_scope(&mut builder, query);
    builder.push(" AND i.attribute_key = ").push_bind(key.to_string()).push(" AND i.value_number IS NOT NULL GROUP BY bucket");
    let counted: Vec<(i32, i64)> = builder.build_query_as().fetch_all(pool).await?;
    Ok(assemble(low, high, counted))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_land_in_their_band_and_the_top_edge_joins_the_last_band() {
        let buckets = assemble(0.0, 120.0, vec![(1, 2), (12, 1), (13, 4)]);
        assert_eq!(buckets.len(), 12);
        assert_eq!(buckets[0].count, 2);
        assert_eq!(buckets[11].count, 5);
        assert!(assemble(5.0, 5.0, Vec::new()).is_empty());
    }
}
