use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::reasons_types::AdminReasonView;

const COLUMNS: &str = r#"r.code, r.name_en, r.name_fr,
    (SELECT c.id FROM categories c WHERE c.path = r.category_path) AS category_id,
    r.category_path, r.position, r.active,
    (SELECT COUNT(*) FROM listing_reports l WHERE l.reason_code = r.code) AS report_count,
    r.updated_at"#;

const FILTER: &str = r#"WHERE ($1::boolean IS NULL OR r.active = $1)
    AND ($2::text IS NULL OR r.name_en ILIKE $2 ESCAPE '\' OR r.name_fr ILIKE $2 ESCAPE '\' OR r.code ILIKE $2 ESCAPE '\')"#;

pub async fn list(pool: &PgPool, active: Option<bool>, search: Option<&str>, page: PageRequest) -> Result<Page<AdminReasonView>> {
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) FROM report_reasons r {FILTER}"))
        .bind(active)
        .bind(search)
        .fetch_one(pool)
        .await?;
    let sql = format!("SELECT {COLUMNS} FROM report_reasons r {FILTER} ORDER BY r.position, r.code LIMIT $3 OFFSET $4");
    let items = sqlx::query_as::<_, AdminReasonView>(&sql)
        .bind(active)
        .bind(search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn find(pool: &PgPool, code: &str) -> Result<Option<AdminReasonView>> {
    let sql = format!("SELECT {COLUMNS} FROM report_reasons r WHERE r.code = $1");
    Ok(sqlx::query_as::<_, AdminReasonView>(&sql).bind(code).fetch_optional(pool).await?)
}

pub async fn category_path(pool: &PgPool, category_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT path FROM categories WHERE id = $1").bind(category_id).fetch_optional(pool).await?)
}
