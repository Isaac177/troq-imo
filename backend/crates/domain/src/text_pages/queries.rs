use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::types::{TextPageInput, TextPageView};

const COLUMNS: &str = "slug, title_en, title_fr, body_en, body_fr, updated_at";

pub async fn list(pool: &PgPool, page: PageRequest) -> Result<Page<TextPageView>> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM text_pages").fetch_one(pool).await?;
    let sql = format!("SELECT {COLUMNS} FROM text_pages ORDER BY position, slug LIMIT $1 OFFSET $2");
    let items = sqlx::query_as::<_, TextPageView>(&sql).bind(page.limit()).bind(page.offset()).fetch_all(pool).await?;
    Ok(Page::new(items, total, page))
}

pub async fn find(pool: &PgPool, slug: &str) -> Result<Option<TextPageView>> {
    let sql = format!("SELECT {COLUMNS} FROM text_pages WHERE slug = $1");
    Ok(sqlx::query_as::<_, TextPageView>(&sql).bind(slug).fetch_optional(pool).await?)
}

pub async fn update(pool: &PgPool, slug: &str, input: &TextPageInput, actor_id: &str) -> Result<Option<TextPageView>> {
    let sql = format!(
        "UPDATE text_pages SET title_en = $2, title_fr = $3, body_en = $4, body_fr = $5, updated_by = $6, updated_at = now() WHERE slug = $1 RETURNING {COLUMNS}"
    );
    Ok(sqlx::query_as::<_, TextPageView>(&sql)
        .bind(slug)
        .bind(&input.title_en)
        .bind(&input.title_fr)
        .bind(&input.body_en)
        .bind(&input.body_fr)
        .bind(actor_id)
        .fetch_optional(pool)
        .await?)
}
