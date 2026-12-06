use kernel::error::Result;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::filter_sql::{point_sql, push_where, Skip, FROM_SQL};
use super::ranking::{push_score, RankingWeights};
use super::types::{SearchQuery, SortKey};

pub async fn count(pool: &PgPool, query: &SearchQuery) -> Result<i64> {
    let mut builder = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    push_where(&mut builder, query, Skip::Nothing);
    Ok(builder.build_query_scalar().fetch_one(pool).await?)
}

fn push_order(builder: &mut QueryBuilder<'_, Postgres>, query: &SearchQuery, weights: &RankingWeights) {
    builder.push(" ORDER BY ");
    match query.sort {
        SortKey::Relevance => {
            push_score(builder, query, weights);
            builder.push(" DESC, ls.published_at DESC NULLS LAST, ls.listing_id");
        }
        SortKey::Newest => {
            builder.push("ls.published_at DESC NULLS LAST, ls.listing_id");
        }
        SortKey::PriceAsc => {
            builder.push(query.price_column()).push(" ASC NULLS LAST, ls.listing_id");
        }
        SortKey::PriceDesc => {
            builder.push(query.price_column()).push(" DESC NULLS LAST, ls.listing_id");
        }
        SortKey::Distance => {
            if let Some(geo) = query.geo {
                builder.push("ST_Distance(ls.location, ");
                point_sql(builder, geo);
                builder.push(") ASC NULLS LAST, ls.listing_id");
            } else {
                builder.push("ls.published_at DESC NULLS LAST, ls.listing_id");
            }
        }
    }
}

pub async fn page_ids(pool: &PgPool, query: &SearchQuery, weights: &RankingWeights) -> Result<Vec<(String, Option<f64>)>> {
    let mut builder = QueryBuilder::<Postgres>::new("SELECT ls.listing_id, ");
    match query.geo {
        Some(geo) => {
            builder.push("ST_Distance(ls.location, ");
            point_sql(&mut builder, geo);
            builder.push(")::float8");
        }
        None => {
            builder.push("NULL::float8");
        }
    }
    builder.push(FROM_SQL);
    push_where(&mut builder, query, Skip::Nothing);
    push_order(&mut builder, query, weights);
    builder
        .push(" LIMIT ")
        .push_bind(query.page.limit())
        .push(" OFFSET ")
        .push_bind(query.page.offset());
    Ok(builder.build_query_as().fetch_all(pool).await?)
}

#[cfg(test)]
mod tests {
    use kernel::paging::PageRequest;

    use super::super::terms::Terms;
    use super::*;

    fn query(sort: SortKey) -> SearchQuery {
        SearchQuery {
            city: "GOMA".to_string(),
            lang: "en".to_string(),
            category: None,
            schema: None,
            listing_types: Vec::new(),
            regions: Vec::new(),
            seller: None,
            price_min: None,
            price_max: None,
            usd: false,
            money_keys: Vec::new(),
            posted_within: None,
            badges: Vec::new(),
            terms: Terms::parse(Some("toyota")),
            attributes: Vec::new(),
            geo: None,
            sort,
            page: PageRequest::default(),
        }
    }

    fn order(sort: SortKey) -> String {
        let mut builder = QueryBuilder::<Postgres>::new("SELECT 1");
        push_order(&mut builder, &query(sort), &RankingWeights::default());
        builder.sql().to_string()
    }

    #[test]
    fn relevance_scores_with_text_and_quality_and_breaks_ties_by_date() {
        let text = order(SortKey::Relevance);
        assert!(text.contains("listing_search_rank(ls.vec"));
        assert!(text.contains("ls.quality_score"));
        assert!(text.ends_with("DESC, ls.published_at DESC NULLS LAST, ls.listing_id"));
    }

    #[test]
    fn plain_sorts_are_stable_and_use_the_projection_columns() {
        assert!(order(SortKey::Newest).contains("ls.published_at DESC NULLS LAST, ls.listing_id"));
        assert!(order(SortKey::PriceAsc).contains("ls.price_cdf ASC NULLS LAST"));
        assert!(order(SortKey::PriceDesc).contains("ls.price_cdf DESC NULLS LAST"));
    }

    #[test]
    fn distance_sort_without_a_position_falls_back_to_newest() {
        assert!(order(SortKey::Distance).contains("ls.published_at DESC"));
    }
}
