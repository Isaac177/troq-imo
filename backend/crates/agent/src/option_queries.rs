use kernel::error::Result;
use sqlx::PgPool;

pub const PAGE_SIZE: i64 = 25;

#[derive(Debug, Clone, PartialEq, sqlx::FromRow)]
pub struct OptionRow {
    pub code: String,
    pub label: String,
    pub parent_code: Option<String>,
}

pub fn like_text(value: &str) -> String {
    value.chars().filter(|character| !matches!(character, '%' | '_' | '\\')).collect::<String>().trim().to_lowercase()
}

pub async fn list(
    pool: &PgPool,
    set_key: &str,
    parent_code: Option<&str>,
    query: Option<&str>,
    locale: &str,
    page: i64,
) -> Result<(Vec<OptionRow>, i64)> {
    let pattern = query.map(like_text).filter(|text| !text.is_empty()).map(|text| format!("%{text}%"));
    let filter = "FROM options o
         JOIN option_sets s ON s.id = o.option_set_id
         LEFT JOIN options p ON p.id = o.parent_option_id
         LEFT JOIN option_translations t ON t.option_id = o.id AND t.locale = $2
         LEFT JOIN option_translations e ON e.option_id = o.id AND e.locale = 'en'
         WHERE s.key = $1 AND s.status = 'ACTIVE' AND o.status = 'ACTIVE'
           AND ($3::text IS NULL OR p.code = $3)
           AND ($4::text IS NULL OR lower(COALESCE(t.label, e.label, o.code)) LIKE $4 OR lower(o.code) LIKE $4)";
    let rows = sqlx::query_as::<_, OptionRow>(&format!(
        "SELECT o.code, COALESCE(t.label, e.label, o.code) AS label, p.code AS parent_code {filter}
         ORDER BY o.position, label, o.code LIMIT $5 OFFSET $6"
    ))
    .bind(set_key)
    .bind(locale)
    .bind(parent_code)
    .bind(pattern.as_deref())
    .bind(PAGE_SIZE)
    .bind((page.max(1) - 1) * PAGE_SIZE)
    .fetch_all(pool)
    .await?;
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) {filter}"))
        .bind(set_key)
        .bind(locale)
        .bind(parent_code)
        .bind(pattern.as_deref())
        .fetch_one(pool)
        .await?;
    Ok((rows, total))
}

pub fn pick_match(rows: &[(String, bool)], raw: &str) -> Option<String> {
    if let Some((code, _)) = rows.iter().find(|(_, exact)| *exact) {
        return Some(code.clone());
    }
    (rows.len() == 1 && raw.trim().chars().count() >= 3).then(|| rows[0].0.clone())
}

pub async fn resolve(pool: &PgPool, set_key: &str, parent_code: Option<&str>, raw: &str) -> Result<Option<String>> {
    let wanted = like_text(raw);
    if wanted.is_empty() {
        return Ok(None);
    }
    let rows: Vec<(String, bool)> = sqlx::query_as(
        "SELECT o.code,
                (lower(o.code) = $3 OR EXISTS (SELECT 1 FROM option_translations x WHERE x.option_id = o.id AND lower(x.label) = $3)) AS exact
         FROM options o
         JOIN option_sets s ON s.id = o.option_set_id
         LEFT JOIN options p ON p.id = o.parent_option_id
         WHERE s.key = $1 AND o.status = 'ACTIVE' AND ($2::text IS NULL OR p.code = $2)
           AND (lower(o.code) = $3 OR EXISTS (SELECT 1 FROM option_translations x WHERE x.option_id = o.id AND lower(x.label) LIKE '%' || $3 || '%'))
         ORDER BY o.position, o.code LIMIT 6",
    )
    .bind(set_key)
    .bind(parent_code)
    .bind(&wanted)
    .fetch_all(pool)
    .await?;
    Ok(pick_match(&rows, raw))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn like_text_drops_wildcards() {
        assert_eq!(like_text(" Toy%ota_ "), "toyota");
    }

    #[test]
    fn exact_matches_beat_partial_ones() {
        let rows = vec![("COROLLA_CROSS".to_string(), false), ("COROLLA".to_string(), true)];
        assert_eq!(pick_match(&rows, "Corolla"), Some("COROLLA".to_string()));
    }

    #[test]
    fn a_single_partial_match_is_accepted_only_for_longer_text() {
        let rows = vec![("LAND_CRUISER_PRADO".to_string(), false)];
        assert_eq!(pick_match(&rows, "Prado"), Some("LAND_CRUISER_PRADO".to_string()));
        assert_eq!(pick_match(&rows, "Pr"), None);
        assert_eq!(pick_match(&[("A".to_string(), false), ("B".to_string(), false)], "Prado"), None);
    }
}
