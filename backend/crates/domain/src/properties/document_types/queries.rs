use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::types::{AdminDocumentTypeView, DocumentTypeListQuery};
use crate::properties::http::like_pattern;

const COLUMNS: &str = r#"d.code, d.name_en, d.name_fr, d.sort_order, d.active,
    (SELECT COUNT(*) FROM assets p WHERE p.document_type = d.code) AS property_count,
    d.updated_at"#;

const FILTER: &str = r#"WHERE ($1::boolean IS NULL OR d.active = $1)
    AND ($2::text IS NULL OR d.name_en ILIKE $2 ESCAPE '\' OR d.name_fr ILIKE $2 ESCAPE '\' OR d.code ILIKE $2 ESCAPE '\')"#;

pub async fn list(pool: &PgPool, query: &DocumentTypeListQuery, active: Option<bool>, page: PageRequest) -> Result<Page<AdminDocumentTypeView>> {
    let search = like_pattern(query.search.as_deref());
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) FROM property_document_types d {FILTER}"))
        .bind(active)
        .bind(&search)
        .fetch_one(pool)
        .await?;
    let sql = format!("SELECT {COLUMNS} FROM property_document_types d {FILTER} ORDER BY d.sort_order, d.code LIMIT $3 OFFSET $4");
    let items = sqlx::query_as::<_, AdminDocumentTypeView>(&sql)
        .bind(active)
        .bind(&search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn find(pool: &PgPool, code: &str) -> Result<Option<AdminDocumentTypeView>> {
    let sql = format!("SELECT {COLUMNS} FROM property_document_types d WHERE d.code = $1");
    Ok(sqlx::query_as::<_, AdminDocumentTypeView>(&sql).bind(code).fetch_optional(pool).await?)
}
