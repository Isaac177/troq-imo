use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::types::{
    PropertyTypeListQuery, PropertyTypePublicView, PropertyTypeRecord, PropertyTypeView,
};
use crate::properties::http::like_pattern;

const ADMIN_COLUMNS: &str = r#"t.code, t.name_en, t.name_fr, t.icon, t.sort_order, t.active, t.fields,
    t.required_fields,
    (SELECT COUNT(*) FROM assets p WHERE p.property_type = t.code) AS property_count,
    t.updated_at"#;

const PUBLIC_COLUMNS: &str = r#"t.code, t.name_en, t.name_fr, t.icon, t.sort_order, t.fields,
    t.required_fields"#;

const ADMIN_FILTER: &str = r#"WHERE ($1::boolean IS NULL OR t.active = $1)
    AND ($2::text IS NULL OR t.name_en ILIKE $2 ESCAPE '\' OR t.name_fr ILIKE $2 ESCAPE '\' OR t.code ILIKE $2 ESCAPE '\')"#;

pub async fn catalog(pool: &PgPool, page: PageRequest) -> Result<Page<PropertyTypePublicView>> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM property_types t WHERE t.active")
        .fetch_one(pool)
        .await?;
    let sql = format!(
        "SELECT {PUBLIC_COLUMNS} FROM property_types t WHERE t.active ORDER BY t.sort_order, t.code LIMIT $1 OFFSET $2"
    );
    let items = sqlx::query_as::<_, PropertyTypePublicView>(&sql)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn list(
    pool: &PgPool,
    query: &PropertyTypeListQuery,
    active: Option<bool>,
    page: PageRequest,
) -> Result<Page<PropertyTypeView>> {
    let search = like_pattern(query.search.as_deref());
    let total: i64 = sqlx::query_scalar(&format!(
        "SELECT COUNT(*) FROM property_types t {ADMIN_FILTER}"
    ))
    .bind(active)
    .bind(&search)
    .fetch_one(pool)
    .await?;
    let sql = format!(
        "SELECT {ADMIN_COLUMNS} FROM property_types t {ADMIN_FILTER} ORDER BY t.sort_order, t.code LIMIT $3 OFFSET $4"
    );
    let items = sqlx::query_as::<_, PropertyTypeView>(&sql)
        .bind(active)
        .bind(&search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn find(pool: &PgPool, code: &str) -> Result<Option<PropertyTypeView>> {
    let sql = format!("SELECT {ADMIN_COLUMNS} FROM property_types t WHERE t.code = $1");
    Ok(sqlx::query_as::<_, PropertyTypeView>(&sql)
        .bind(code)
        .fetch_optional(pool)
        .await?)
}

pub async fn record_for_key_share_on(
    conn: &mut sqlx::PgConnection,
    code: &str,
) -> Result<Option<PropertyTypeRecord>> {
    Ok(sqlx::query_as::<_, PropertyTypeRecord>(
        "SELECT code, active, fields, required_fields FROM property_types WHERE code = $1 FOR KEY SHARE",
    )
    .bind(code)
    .fetch_optional(&mut *conn)
    .await?)
}

pub async fn options(pool: &PgPool) -> Result<Vec<PropertyTypePublicView>> {
    let sql = format!(
        "SELECT {PUBLIC_COLUMNS} FROM property_types t WHERE t.active ORDER BY t.sort_order, t.code"
    );
    Ok(sqlx::query_as::<_, PropertyTypePublicView>(&sql).fetch_all(pool).await?)
}

pub async fn document_types(pool: &PgPool) -> Result<Vec<super::types::DocumentTypeView>> {
    Ok(sqlx::query_as::<_, super::types::DocumentTypeView>(
        r#"SELECT code, name_en, name_fr, sort_order FROM property_document_types
           WHERE active ORDER BY sort_order, code"#,
    )
    .fetch_all(pool)
    .await?)
}
