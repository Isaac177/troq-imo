use kernel::city::City;
use kernel::error::Result;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::super::facets::push_search;
use super::super::query_public::{FROM_SQL, VISIBLE_SQL};
use super::tokens::{SearchTerms, FUZZY_MIN_LEN};

pub async fn offers(pool: &PgPool, city: City, terms: &SearchTerms) -> Result<Vec<(String, String, String, String)>> {
    let mut builder = QueryBuilder::<Postgres>::new(format!(
        "SELECT o.id, o.title_en, o.title_fr, COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') AS neighborhood{FROM_SQL}"
    ));
    builder.push_bind(city.code()).push(VISIBLE_SQL);
    push_search(&mut builder, terms);
    builder
        .push(" ORDER BY offer_search_score(s.vec, s.terms, offer_search_query(")
        .push_bind(terms.tokens.clone())
        .push("), ")
        .push_bind(terms.tokens.clone())
        .push(", o.published_at) DESC, o.published_at DESC NULLS LAST, o.id LIMIT 5");
    Ok(builder.build_query_as().fetch_all(pool).await?)
}

pub async fn neighborhoods(pool: &PgPool, city: City, terms: &SearchTerms) -> Result<Vec<(String, i64)>> {
    let needle = terms.needle();
    let mut builder = QueryBuilder::<Postgres>::new(format!(
        "SELECT nb, COUNT(*)::bigint AS total FROM (SELECT COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') AS nb{FROM_SQL}"
    ));
    builder
        .push_bind(city.code())
        .push(VISIBLE_SQL)
        .push(") t WHERE nb <> '' AND (lower(immutable_unaccent(nb)) LIKE ")
        .push_bind(format!("%{needle}%"));
    if needle.len() >= FUZZY_MIN_LEN {
        builder.push(" OR ").push_bind(needle.clone()).push("::text <% lower(immutable_unaccent(nb))");
    }
    builder.push(") GROUP BY nb ORDER BY total DESC, nb LIMIT 4");
    Ok(builder.build_query_as().fetch_all(pool).await?)
}

pub async fn property_types(pool: &PgPool, city: City, terms: &SearchTerms) -> Result<Vec<(String, String, String, i64)>> {
    let needle = terms.needle();
    let pattern = format!("%{needle}%");
    let mut builder = QueryBuilder::<Postgres>::new(format!(
        "SELECT pt.code, pt.name_en, pt.name_fr, COUNT(*)::bigint AS total FROM (SELECT COALESCE(o.property_type, p.property_type) AS code{FROM_SQL}"
    ));
    builder
        .push_bind(city.code())
        .push(VISIBLE_SQL)
        .push(") v JOIN property_types pt ON pt.code = v.code WHERE (lower(immutable_unaccent(pt.name_en)) LIKE ")
        .push_bind(pattern.clone())
        .push(" OR lower(immutable_unaccent(pt.name_fr)) LIKE ")
        .push_bind(pattern);
    if needle.len() >= FUZZY_MIN_LEN {
        builder
            .push(" OR ")
            .push_bind(needle.clone())
            .push("::text <% lower(immutable_unaccent(pt.name_en)) OR ")
            .push_bind(needle)
            .push("::text <% lower(immutable_unaccent(pt.name_fr))");
    }
    builder.push(") GROUP BY pt.code, pt.name_en, pt.name_fr, pt.sort_order ORDER BY total DESC, pt.sort_order LIMIT 3");
    Ok(builder.build_query_as().fetch_all(pool).await?)
}
