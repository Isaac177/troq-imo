use std::collections::HashMap;

use kernel::error::Result;
use sqlx::PgPool;

use super::counts::category_counts;
use super::lang::BASE_LANG;
use super::terms::FUZZY_MIN_LEN;
use super::types::{CategorySuggestion, RegionSuggestion, SuggestQuery, SuggestResponse, TermSuggestion};

const LIMIT: usize = 5;
const FETCH: i64 = 24;

type LabelRow = (String, String, Option<String>, String, String);

fn dedupe(rows: Vec<LabelRow>, lang: &str) -> Vec<(String, String, Option<String>)> {
    let mut order: Vec<String> = Vec::new();
    let mut best: HashMap<String, (u8, String, Option<String>)> = HashMap::new();
    for (id, locale, path, label, _) in rows {
        let rank = if locale == lang { 0 } else if locale == BASE_LANG { 1 } else { 2 };
        match best.get(&id) {
            Some((current, _, _)) if *current <= rank => {}
            Some(_) => {
                best.insert(id, (rank, label, path));
            }
            None => {
                order.push(id.clone());
                best.insert(id, (rank, label, path));
            }
        }
    }
    order
        .into_iter()
        .filter_map(|id| best.remove(&id).map(|(_, label, path)| (id, label, path)))
        .take(LIMIT)
        .collect()
}

async fn matches(pool: &PgPool, query: &SuggestQuery, kind: &str, scope: Option<&str>) -> Result<Vec<LabelRow>> {
    let needle = query.terms.needle();
    let fuzzy = needle.len() >= FUZZY_MIN_LEN;
    Ok(sqlx::query_as::<_, LabelRow>(
        r#"SELECT ref_id, locale, path, label, norm FROM listing_suggestions
           WHERE kind = $1 AND city_id = $2
             AND (norm LIKE $3 OR ($5 AND $4::text <% norm))
             AND ($6::text IS NULL OR path = $6 OR path LIKE $6 || '/%')
           ORDER BY (norm LIKE $4 || '%') DESC, weight, length(norm), ref_id
           LIMIT $7"#,
    )
    .bind(kind)
    .bind(&query.city)
    .bind(format!("%{needle}%"))
    .bind(needle)
    .bind(fuzzy)
    .bind(scope)
    .bind(FETCH)
    .fetch_all(pool)
    .await?)
}

async fn terms(pool: &PgPool, query: &SuggestQuery) -> Result<Vec<TermSuggestion>> {
    let last = query.terms.last().to_string();
    let fuzzy = last.len() >= FUZZY_MIN_LEN;
    let rows = sqlx::query_as::<_, (String, i64)>(
        r#"SELECT term, listing_count::bigint FROM listing_term_stats
           WHERE city_id = $1 AND (term LIKE $2 || '%' OR ($3 AND $2::text <% term))
           ORDER BY (term LIKE $2 || '%') DESC, listing_count DESC, term
           LIMIT $4"#,
    )
    .bind(&query.city)
    .bind(last)
    .bind(fuzzy)
    .bind(LIMIT as i64)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().map(|(term, count)| TermSuggestion { term, count }).collect())
}

pub async fn run(pool: &PgPool, query: &SuggestQuery) -> Result<SuggestResponse> {
    let scope = query.category.as_ref().map(|scope| scope.path.as_str());
    let (categories, regions, term_rows, counts) = futures::try_join!(
        matches(pool, query, "CATEGORY", scope),
        matches(pool, query, "REGION", None),
        terms(pool, query),
        category_counts(pool, &query.city)
    )?;
    Ok(SuggestResponse {
        categories: dedupe(categories, &query.lang)
            .into_iter()
            .map(|(id, label, path)| CategorySuggestion {
                listing_count: counts.get(&id).copied().unwrap_or(0),
                id,
                path: path.unwrap_or_default(),
                label,
            })
            .collect(),
        terms: term_rows,
        regions: dedupe(regions, &query.lang).into_iter().map(|(id, label, _)| RegionSuggestion { id, label }).collect(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(id: &str, locale: &str, label: &str) -> LabelRow {
        (id.to_string(), locale.to_string(), None, label.to_string(), label.to_lowercase())
    }

    #[test]
    fn dedupe_prefers_the_request_language_then_english_and_keeps_order() {
        let rows = vec![row("a", "en", "Cars"), row("b", "fr", "Maisons"), row("a", "fr", "Voitures"), row("b", "en", "Houses")];
        let picked = dedupe(rows, "fr");
        assert_eq!(picked.iter().map(|item| item.0.as_str()).collect::<Vec<_>>(), vec!["a", "b"]);
        assert_eq!(picked[0].1, "Voitures");
        assert_eq!(picked[1].1, "Maisons");
    }

    #[test]
    fn dedupe_caps_the_number_of_results() {
        let rows: Vec<LabelRow> = (0..20).map(|index| row(&format!("c{index}"), "en", "x")).collect();
        assert_eq!(dedupe(rows, "en").len(), LIMIT);
    }
}
