use std::collections::HashMap;

use domain::catalog::effective_rules_for;
use kernel::error::Result;
use sqlx::PgPool;

use crate::fact_specs::PhotoRow;

pub const DEFAULT_MIN_WORDS: usize = 40;
pub const DEFAULT_PHOTO_FOCUS: &str = "The item or place shown, visible lettering, colour, material and visible condition.";

#[derive(Debug, Clone, PartialEq)]
pub struct Profile {
    pub min_description_words: usize,
    pub photo_focus: String,
}

impl Default for Profile {
    fn default() -> Self {
        Self { min_description_words: DEFAULT_MIN_WORDS, photo_focus: DEFAULT_PHOTO_FOCUS.to_string() }
    }
}

pub async fn profile(pool: &PgPool, ancestors: &[String]) -> Result<Profile> {
    let rows: Vec<(String, i32, String)> =
        sqlx::query_as("SELECT category_id, min_description_words, photo_focus FROM agent_category_profiles WHERE category_id = ANY($1)")
            .bind(ancestors)
            .fetch_all(pool)
            .await?;
    let deepest = rows.into_iter().max_by_key(|(id, _, _)| ancestors.iter().position(|ancestor| ancestor == id));
    Ok(deepest
        .map(|(_, words, focus)| Profile { min_description_words: words.max(0) as usize, photo_focus: focus })
        .unwrap_or_default())
}

pub async fn photo_rows(pool: &PgPool, ancestors: &[String]) -> Result<Vec<PhotoRow>> {
    let rows: Vec<(String, Option<f32>, String)> = sqlx::query_as(
        "SELECT attribute_key, auto_accept_confidence, category_id FROM agent_photo_attributes WHERE category_id = ANY($1)",
    )
    .bind(ancestors)
    .fetch_all(pool)
    .await?;
    let mut deepest: HashMap<String, (usize, Option<f32>)> = HashMap::new();
    for (key, threshold, category_id) in rows {
        let depth = ancestors.iter().position(|ancestor| *ancestor == category_id).unwrap_or(0);
        let entry = deepest.entry(key).or_insert((depth, threshold));
        if depth >= entry.0 {
            *entry = (depth, threshold);
        }
    }
    let mut result: Vec<PhotoRow> = deepest
        .into_iter()
        .map(|(attribute_key, (_, auto_accept_confidence))| PhotoRow { attribute_key, auto_accept_confidence })
        .collect();
    result.sort_by(|a, b| a.attribute_key.cmp(&b.attribute_key));
    Ok(result)
}

pub async fn prohibited_items(pool: &PgPool, category_id: &str, locale: &str) -> Result<Vec<String>> {
    let rules: Vec<String> = effective_rules_for(pool, category_id)
        .await?
        .into_iter()
        .filter(|rule| rule.rule_type == "PROHIBITED_ITEM" && rule.action != "FLAG")
        .map(|rule| rule.id)
        .collect();
    if rules.is_empty() {
        return Ok(Vec::new());
    }
    let labels: Vec<(String, String, String)> =
        sqlx::query_as("SELECT rule_id, locale, label FROM category_rule_translations WHERE rule_id = ANY($1) AND locale IN ($2, 'en')")
            .bind(&rules)
            .bind(locale)
            .fetch_all(pool)
            .await?;
    let mut items = Vec::new();
    for id in &rules {
        let own = labels.iter().find(|(rule, language, _)| rule == id && language == locale);
        let fallback = labels.iter().find(|(rule, language, _)| rule == id && language == "en");
        if let Some((_, _, label)) = own.or(fallback) {
            items.push(label.clone());
        }
    }
    Ok(items)
}

pub fn search_words(query: &str) -> Vec<String> {
    let mut words: Vec<String> = query
        .split(|character: char| !character.is_alphanumeric())
        .map(str::to_lowercase)
        .filter(|word| word.chars().count() >= 2)
        .collect();
    words.dedup();
    words.truncate(6);
    words
}

#[derive(Debug, Clone, PartialEq)]
pub struct CategoryHit {
    pub id: String,
    pub path: String,
    pub hits: i64,
}

pub async fn search_leaves(pool: &PgPool, city: &str, words: &[String], limit: i64) -> Result<Vec<CategoryHit>> {
    let rows: Vec<(String, String, i64)> = sqlx::query_as(
        "WITH leaf AS (
            SELECT c.id, c.path, c.level, c.position FROM categories c
            WHERE c.status = 'ACTIVE'
              AND NOT EXISTS (SELECT 1 FROM categories k WHERE k.parent_id = c.id AND k.status <> 'RETIRED')
              AND NOT EXISTS (SELECT 1 FROM categories a WHERE c.path LIKE a.path || '/%' AND a.status <> 'ACTIVE')
              AND EXISTS (SELECT 1 FROM category_cities cc WHERE cc.category_id = c.id AND cc.city_code = $1 AND cc.enabled)
         ), crumb AS (
            SELECT l.id, lower(string_agg(t.name || ' ' || COALESCE(t.short_name, ''), ' ') || ' ' || replace(l.path, '-', ' ')) AS haystack
            FROM leaf l
            JOIN categories a ON a.path = l.path OR l.path LIKE a.path || '/%'
            JOIN category_translations t ON t.category_id = a.id
            GROUP BY l.id, l.path
         ), scored AS (
            SELECT l.id, l.path, l.level, l.position,
                   (SELECT COUNT(*) FROM unnest($2::text[]) w WHERE crumb.haystack LIKE '%' || w || '%')::bigint AS hits
            FROM leaf l JOIN crumb ON crumb.id = l.id
         )
         SELECT id, path, hits FROM scored WHERE hits > 0 ORDER BY hits DESC, level DESC, position, id LIMIT $3",
    )
    .bind(city)
    .bind(words)
    .bind(limit)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().map(|(id, path, hits)| CategoryHit { id, path, hits }).collect())
}

pub async fn breadcrumbs(pool: &PgPool, leaf_ids: &[String], locale: &str) -> Result<HashMap<String, Vec<String>>> {
    let rows: Vec<(String, String)> = sqlx::query_as(
        "SELECT l.id, COALESCE(t.name, e.name, a.slug)
         FROM categories l
         JOIN categories a ON a.path = l.path OR l.path LIKE a.path || '/%'
         LEFT JOIN category_translations t ON t.category_id = a.id AND t.locale = $2
         LEFT JOIN category_translations e ON e.category_id = a.id AND e.locale = 'en'
         WHERE l.id = ANY($1)
         ORDER BY l.id, a.level",
    )
    .bind(leaf_ids)
    .bind(locale)
    .fetch_all(pool)
    .await?;
    let mut crumbs: HashMap<String, Vec<String>> = HashMap::new();
    for (id, name) in rows {
        crumbs.entry(id).or_default().push(name);
    }
    Ok(crumbs)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn search_words_are_lowercase_alphanumeric_and_bounded() {
        assert_eq!(search_words("Used cars, Toyota!"), vec!["used", "cars", "toyota"]);
        assert_eq!(search_words("a b % _"), Vec::<String>::new());
        assert_eq!(search_words("one two three four five six seven eight").len(), 6);
    }

    #[test]
    fn default_profile_is_generic() {
        assert_eq!(Profile::default().min_description_words, DEFAULT_MIN_WORDS);
    }
}
