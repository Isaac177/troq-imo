use kernel::error::Result;
use sqlx::{FromRow, PgPool};

#[derive(Debug, FromRow)]
pub struct ListRow {
    pub id: String,
    pub parent_id: Option<String>,
    pub slug: String,
    pub path: String,
    pub level: i16,
    pub icon: String,
    pub position: i32,
    pub status: String,
    pub version: i32,
    pub child_count: i64,
    pub cities: Vec<String>,
}

#[derive(Debug, Default)]
pub struct ListFilter<'a> {
    pub status: Option<&'a str>,
    pub pattern: Option<&'a str>,
    pub id: Option<&'a str>,
    pub parent_id: Option<&'a str>,
    pub roots_only: bool,
}

const WHERE: &str = r#"WHERE ($1::text IS NULL OR c.status = $1)
             AND ($2::text IS NULL OR c.slug ILIKE $2 OR EXISTS (
                 SELECT 1 FROM category_translations t WHERE t.category_id = c.id AND t.name ILIKE $2))
             AND ($3::text IS NULL OR c.id = $3)
             AND ($4::text IS NULL OR c.parent_id = $4)
             AND (NOT $5 OR c.parent_id IS NULL)"#;

pub async fn list(pool: &PgPool, filter: &ListFilter<'_>, limit: i64, offset: i64) -> Result<Vec<ListRow>> {
    let rows = sqlx::query_as::<_, ListRow>(&format!(
        r#"SELECT c.id, c.parent_id, c.slug, c.path, c.level, c.icon, c.position, c.status, c.version,
                  (SELECT count(*) FROM categories ch WHERE ch.parent_id = c.id AND ch.status <> 'RETIRED') AS child_count,
                  ARRAY(SELECT cc.city_code FROM category_cities cc WHERE cc.category_id = c.id AND cc.enabled ORDER BY cc.city_code) AS cities
           FROM categories c
           {WHERE}
           ORDER BY c.level, c.position, c.id LIMIT $6 OFFSET $7"#
    ))
    .bind(filter.status)
    .bind(filter.pattern)
    .bind(filter.id)
    .bind(filter.parent_id)
    .bind(filter.roots_only)
    .bind(limit)
    .bind(offset)
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn count(pool: &PgPool, filter: &ListFilter<'_>) -> Result<i64> {
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT count(*) FROM categories c {WHERE}"))
        .bind(filter.status)
        .bind(filter.pattern)
        .bind(filter.id)
        .bind(filter.parent_id)
        .bind(filter.roots_only)
        .fetch_one(pool)
        .await?;
    Ok(total)
}
