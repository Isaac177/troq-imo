use kernel::error::Result;
use sqlx::{FromRow, PgPool, Postgres, QueryBuilder};

use super::filter_sql::{push_money_scope, push_where, Skip, FROM_SQL};
use super::types::SearchQuery;

#[derive(Debug, FromRow)]
pub struct FacetRow {
    pub attribute_key: String,
    pub value_text: Option<String>,
    pub value_bool: Option<bool>,
    pub value_number: Option<f64>,
    pub total: i64,
    pub low: Option<f64>,
    pub high: Option<f64>,
}

pub async fn attribute_rows(
    pool: &PgPool,
    query: &SearchQuery,
    keys: &[String],
    numeric_keys: &[String],
    skip: Skip<'_>,
) -> Result<Vec<FacetRow>> {
    if keys.is_empty() {
        return Ok(Vec::new());
    }
    let mut builder = QueryBuilder::<Postgres>::new(
        "WITH facet_rows AS (SELECT i.attribute_key, i.value_text, i.value_bool, i.value_number, i.value_number_max, \
         CASE WHEN i.attribute_key = ANY(",
    );
    builder.push_bind(numeric_keys.to_vec()).push(") THEN i.value_number END AS option_number");
    builder.push(FROM_SQL).push(" JOIN listing_attribute_index i ON i.listing_id = ls.listing_id");
    push_where(&mut builder, query, skip);
    push_money_scope(&mut builder, query);
    builder
        .push(" AND i.attribute_key = ANY(")
        .push_bind(keys.to_vec())
        .push(")) SELECT attribute_key, value_text, value_bool, option_number::float8 AS value_number, COUNT(*)::bigint AS total, \
             MIN(value_number)::float8 AS low, MAX(COALESCE(value_number_max, value_number))::float8 AS high \
             FROM facet_rows GROUP BY attribute_key, value_text, value_bool, option_number");
    Ok(builder.build_query_as().fetch_all(pool).await?)
}

pub async fn price_range(pool: &PgPool, query: &SearchQuery) -> Result<(Option<f64>, Option<f64>)> {
    let column = query.price_column();
    let mut builder = QueryBuilder::<Postgres>::new(format!("SELECT MIN({column})::float8 / 100.0, MAX({column})::float8 / 100.0"));
    builder.push(FROM_SQL);
    push_where(&mut builder, query, Skip::Price);
    Ok(builder.build_query_as().fetch_one(pool).await?)
}
