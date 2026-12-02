use kernel::error::Result;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::filter_sql::{push_where, Skip, FROM_SQL};
use super::query_parse::{BADGES, POSTED_WINDOWS};
use super::types::{FacetFilter, FacetOption, SearchQuery};

pub const POSTED_KEY: &str = "posted_within";
pub const BADGE_KEY: &str = "badge";

fn filter(key: &str, options: Vec<FacetOption>) -> FacetFilter {
    FacetFilter {
        key: key.to_string(),
        widget: "CHOICE".to_string(),
        label: String::new(),
        options,
        min: None,
        max: None,
        step: None,
        unit: None,
        value_type: "CHOICE".to_string(),
        buckets: Vec::new(),
    }
}

pub fn posted_options(counts: &[i64], selected: Option<u32>) -> Vec<FacetOption> {
    POSTED_WINDOWS
        .iter()
        .zip(counts)
        .filter(|(days, count)| **count > 0 || selected == Some(**days))
        .map(|(days, count)| FacetOption { code: days.to_string(), label: days.to_string(), count: *count })
        .collect()
}

pub fn badge_options(counts: &[(String, i64)], selected: &[String]) -> Vec<FacetOption> {
    BADGES
        .iter()
        .filter_map(|badge| {
            let count = counts.iter().find(|(code, _)| code == badge).map_or(0, |(_, count)| *count);
            (count > 0 || selected.iter().any(|code| code == badge)).then(|| FacetOption { code: badge.to_string(), label: badge.to_string(), count })
        })
        .collect()
}

async fn posted_counts(pool: &PgPool, query: &SearchQuery) -> Result<Vec<i64>> {
    let mut builder = QueryBuilder::<Postgres>::new("SELECT ");
    for (index, days) in POSTED_WINDOWS.iter().enumerate() {
        if index > 0 {
            builder.push(", ");
        }
        builder.push("(count(*) FILTER (WHERE ls.published_at >= now() - make_interval(days => ").push_bind(*days as i32).push(")))::bigint");
    }
    builder.push(FROM_SQL);
    push_where(&mut builder, query, Skip::Posted);
    let row: (i64, i64, i64) = builder.build_query_as().fetch_one(pool).await?;
    Ok(vec![row.0, row.1, row.2])
}

async fn badge_counts(pool: &PgPool, query: &SearchQuery) -> Result<Vec<(String, i64)>> {
    let mut builder = QueryBuilder::<Postgres>::new("SELECT ls.seller_badge, count(*)::bigint");
    builder.push(FROM_SQL);
    push_where(&mut builder, query, Skip::Badge);
    builder.push(" AND ls.seller_badge IS NOT NULL GROUP BY ls.seller_badge");
    Ok(builder.build_query_as().fetch_all(pool).await?)
}

pub async fn compute(pool: &PgPool, query: &SearchQuery) -> Result<Vec<FacetFilter>> {
    let (posted, badges) = futures::try_join!(posted_counts(pool, query), badge_counts(pool, query))?;
    let mut filters = Vec::new();
    let posted = posted_options(&posted, query.posted_within);
    if !posted.is_empty() {
        filters.push(filter(POSTED_KEY, posted));
    }
    let badges = badge_options(&badges, &query.badges);
    if !badges.is_empty() {
        filters.push(filter(BADGE_KEY, badges));
    }
    Ok(filters)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn empty_windows_are_hidden_unless_selected() {
        let options = posted_options(&[0, 3, 9], None);
        assert_eq!(options.iter().map(|option| option.code.as_str()).collect::<Vec<_>>(), vec!["7", "30"]);
        assert_eq!(posted_options(&[0, 0, 0], Some(1)).len(), 1);
    }

    #[test]
    fn badges_keep_their_fixed_order() {
        let counts = vec![("BUSINESS".to_string(), 2), ("VERIFIED".to_string(), 5)];
        let options = badge_options(&counts, &[]);
        assert_eq!(options.iter().map(|option| option.code.as_str()).collect::<Vec<_>>(), vec!["VERIFIED", "BUSINESS"]);
    }
}
