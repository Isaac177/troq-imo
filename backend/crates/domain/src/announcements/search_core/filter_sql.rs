use sqlx::{Postgres, QueryBuilder};

use super::terms::FUZZY_MIN_LEN;
use super::types::{AttributeCondition, AttributeFilter, GeoFilter, SearchQuery};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Skip<'a> {
    Nothing,
    Attribute(&'a str),
    Price,
    Posted,
    Badge,
}

pub const FROM_SQL: &str = " FROM listing_search ls";

pub fn point_sql(builder: &mut QueryBuilder<'_, Postgres>, geo: GeoFilter) {
    builder
        .push("ST_SetSRID(ST_MakePoint(")
        .push_bind(geo.lon)
        .push(", ")
        .push_bind(geo.lat)
        .push("), 4326)::geography");
}

fn push_attribute(builder: &mut QueryBuilder<'_, Postgres>, filter: &AttributeFilter) {
    let open = |builder: &mut QueryBuilder<'_, Postgres>| {
        builder
            .push(" AND EXISTS (SELECT 1 FROM listing_attribute_index i WHERE i.listing_id = ls.listing_id AND i.attribute_key = ")
            .push_bind(filter.key.clone());
    };
    match &filter.condition {
        AttributeCondition::AnyOf(values) => {
            open(builder);
            builder.push(" AND i.value_text = ANY(").push_bind(values.clone()).push("))");
        }
        AttributeCondition::AllOf(values) => {
            for value in values {
                open(builder);
                builder.push(" AND i.value_text = ").push_bind(value.clone()).push(")");
            }
        }
        AttributeCondition::NumberIn(values) => {
            open(builder);
            builder.push(" AND i.value_number = ANY(").push_bind(values.clone()).push("::numeric[]))");
        }
        AttributeCondition::Bool(flag) => {
            open(builder);
            builder.push(" AND i.value_bool = ").push_bind(*flag).push(")");
        }
        AttributeCondition::Range { min, max } => {
            open(builder);
            if let Some(max) = max {
                builder.push(" AND i.value_number <= ").push_bind(max.clone()).push("::numeric");
            }
            if let Some(min) = min {
                builder
                    .push(" AND COALESCE(i.value_number_max, i.value_number) >= ")
                    .push_bind(min.clone())
                    .push("::numeric");
            }
            builder.push(" AND (i.value_number IS NOT NULL OR i.value_number_max IS NOT NULL))");
        }
    }
}

fn push_terms(builder: &mut QueryBuilder<'_, Postgres>, query: &SearchQuery) {
    let Some(terms) = query.terms.as_ref() else { return };
    for token in &terms.tokens {
        builder.push(" AND (ls.vec @@ listing_search_token(").push_bind(token.clone()).push(")");
        if token.len() >= FUZZY_MIN_LEN {
            builder.push(" OR ").push_bind(token.clone()).push("::text <% ls.terms");
        }
        builder.push(")");
    }
}

pub fn push_where(builder: &mut QueryBuilder<'_, Postgres>, query: &SearchQuery, skip: Skip<'_>) {
    builder.push(" WHERE ls.is_public AND ls.city_id = ").push_bind(query.city.clone());
    if let Some(scope) = query.category.as_ref() {
        builder
            .push(" AND (ls.category_path = ")
            .push_bind(scope.path.clone())
            .push(" OR ls.category_path LIKE ")
            .push_bind(format!("{}/%", scope.path))
            .push(")");
    }
    if query.listing_types.is_empty() {
        builder.push(" AND ls.listing_type IS DISTINCT FROM 'WANTED'");
    } else {
        builder.push(" AND ls.listing_type = ANY(").push_bind(query.listing_types.clone()).push(")");
    }
    if let Some(seller) = &query.seller {
        builder
            .push(" AND ls.listing_id IN (SELECT sl.id FROM listings sl WHERE sl.owner_id = ")
            .push_bind(seller.clone())
            .push(")");
    }
    if !query.regions.is_empty() {
        builder
            .push(" AND ls.region_ids && ARRAY(SELECT r.id FROM regions r WHERE r.city_code = ")
            .push_bind(query.city.clone())
            .push(" AND (r.id = ANY(")
            .push_bind(query.regions.clone())
            .push(") OR r.slug = ANY(")
            .push_bind(query.regions.clone())
            .push(")))");
    }
    if skip != Skip::Price {
        if let Some(min) = query.price_min {
            builder.push(" AND ").push(query.price_column()).push(" >= ").push_bind(min.saturating_mul(100));
        }
        if let Some(max) = query.price_max {
            builder.push(" AND ").push(query.price_column()).push(" <= ").push_bind(max.saturating_mul(100));
        }
    }
    if skip != Skip::Posted {
        if let Some(days) = query.posted_within {
            builder.push(" AND ls.published_at >= now() - make_interval(days => ").push_bind(days as i32).push(")");
        }
    }
    if skip != Skip::Badge && !query.badges.is_empty() {
        builder.push(" AND ls.seller_badge = ANY(").push_bind(query.badges.clone()).push(")");
    }
    push_terms(builder, query);
    if let Some(geo) = query.geo {
        if let Some(radius) = geo.radius_km {
            builder.push(" AND ST_DWithin(ls.location, ");
            point_sql(builder, geo);
            builder.push(", ").push_bind(radius * 1000.0).push(")");
        }
    }
    for filter in &query.attributes {
        if skip == Skip::Attribute(filter.key.as_str()) {
            continue;
        }
        if query.money_keys.contains(&filter.key) {
            builder.push(" AND (ls.price_usd IS NOT NULL) = ").push_bind(query.usd);
        }
        push_attribute(builder, filter);
    }
}

pub fn push_money_scope(builder: &mut QueryBuilder<'_, Postgres>, query: &SearchQuery) {
    if query.money_keys.is_empty() {
        return;
    }
    builder
        .push(" AND (i.attribute_key <> ALL(")
        .push_bind(query.money_keys.clone())
        .push(") OR (ls.price_usd IS NOT NULL) = ")
        .push_bind(query.usd)
        .push(")");
}

#[cfg(test)]
mod tests {
    use std::sync::Arc;

    use kernel::paging::PageRequest;

    use super::super::terms::Terms;
    use super::super::types::{CategoryScope, SortKey};
    use super::*;

    fn base() -> SearchQuery {
        SearchQuery {
            city: "GOMA".to_string(),
            lang: "en".to_string(),
            category: None,
            schema: None::<Arc<crate::catalog::EffectiveSchema>>,
            listing_types: Vec::new(),
            regions: Vec::new(),
            seller: None,
            price_min: None,
            price_max: None,
            usd: false,
            money_keys: Vec::new(),
            posted_within: None,
            badges: Vec::new(),
            terms: None,
            attributes: Vec::new(),
            geo: None,
            sort: SortKey::Newest,
            page: PageRequest::default(),
        }
    }

    fn sql(query: &SearchQuery, skip: Skip<'_>) -> String {
        let mut builder = QueryBuilder::<Postgres>::new("SELECT 1");
        push_where(&mut builder, query, skip);
        builder.sql().to_string()
    }

    #[test]
    fn base_filter_is_public_city_and_hides_wanted() {
        let text = sql(&base(), Skip::Nothing);
        assert!(text.contains("ls.is_public AND ls.city_id = $1"));
        assert!(text.contains("listing_type IS DISTINCT FROM 'WANTED'"));
    }

    #[test]
    fn explicit_types_replace_the_wanted_exclusion() {
        let mut query = base();
        query.listing_types = vec!["WANTED".to_string()];
        let text = sql(&query, Skip::Nothing);
        assert!(text.contains("ls.listing_type = ANY("));
        assert!(!text.contains("IS DISTINCT FROM"));
    }

    #[test]
    fn category_uses_the_path_prefix() {
        let mut query = base();
        query.category = Some(CategoryScope { id: "cat-vehicles".into(), path: "vehicles".into() });
        assert!(sql(&query, Skip::Nothing).contains("ls.category_path LIKE"));
    }

    #[test]
    fn each_attribute_filter_adds_one_exists_and_all_of_adds_one_per_value() {
        let mut query = base();
        query.attributes = vec![
            AttributeFilter { key: "fuel".into(), condition: AttributeCondition::AnyOf(vec!["diesel".into()]) },
            AttributeFilter { key: "amenities".into(), condition: AttributeCondition::AllOf(vec!["wifi".into(), "pool".into()]) },
            AttributeFilter { key: "bedrooms".into(), condition: AttributeCondition::Range { min: Some("2".into()), max: None } },
        ];
        let text = sql(&query, Skip::Nothing);
        assert_eq!(text.matches("EXISTS (SELECT 1 FROM listing_attribute_index").count(), 4);
        assert!(text.contains("COALESCE(i.value_number_max, i.value_number) >="));
    }

    #[test]
    fn skipping_an_attribute_or_price_removes_only_that_clause() {
        let mut query = base();
        query.price_min = Some(10);
        query.attributes =
            vec![AttributeFilter { key: "fuel".into(), condition: AttributeCondition::AnyOf(vec!["diesel".into()]) }];
        assert!(!sql(&query, Skip::Attribute("fuel")).contains("listing_attribute_index"));
        assert!(sql(&query, Skip::Attribute("fuel")).contains("ls.price_cdf >="));
        assert!(!sql(&query, Skip::Price).contains("ls.price_cdf >="));
        assert!(sql(&query, Skip::Price).contains("listing_attribute_index"));
    }

    #[test]
    fn text_search_matches_each_token_and_adds_fuzzy_from_four_letters() {
        let mut query = base();
        query.terms = Terms::parse(Some("tv samsung"));
        let text = sql(&query, Skip::Nothing);
        assert_eq!(text.matches("listing_search_token(").count(), 2);
        assert_eq!(text.matches("<% ls.terms").count(), 1);
    }

    #[test]
    fn radius_adds_a_distance_filter_only_when_given() {
        let mut query = base();
        query.geo = Some(GeoFilter { lat: -1.6, lon: 29.2, radius_km: None });
        assert!(!sql(&query, Skip::Nothing).contains("ST_DWithin"));
        query.geo = Some(GeoFilter { lat: -1.6, lon: 29.2, radius_km: Some(3.0) });
        assert!(sql(&query, Skip::Nothing).contains("ST_DWithin"));
    }
}
