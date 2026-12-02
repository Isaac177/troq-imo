use kernel::error::Result;
use sqlx::PgPool;

pub async fn resolve(pool: &PgPool, city_code: &str, name: &str) -> Result<Option<String>> {
    let rows: Vec<String> = sqlx::query_scalar(
        r#"SELECT id FROM regions
           WHERE city_code = $1 AND active AND level <> 'CITY'
             AND (lower(immutable_unaccent(name_en)) = lower(immutable_unaccent($2))
               OR lower(immutable_unaccent(name_fr)) = lower(immutable_unaccent($2))
               OR slug = lower(immutable_unaccent($2))
               OR EXISTS (SELECT 1 FROM unnest(aliases) a WHERE lower(immutable_unaccent(a)) = lower(immutable_unaccent($2))))
           ORDER BY level DESC, position
           LIMIT 2"#,
    )
    .bind(city_code)
    .bind(name.trim())
    .fetch_all(pool)
    .await?;
    Ok(if rows.len() == 1 { rows.into_iter().next() } else { None })
}
