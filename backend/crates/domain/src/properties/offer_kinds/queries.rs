use kernel::city::City;
use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::types::{OfferKindListQuery, OfferKindView};
use crate::properties::http::like_pattern;

const COLUMNS: &str =
    "code, name_en, name_fr, icon, sort_order, active, updated_at";

const FILTER: &str = r#"WHERE ($1::boolean IS NULL OR active = $1)
    AND ($2::text IS NULL OR name_en ILIKE $2 ESCAPE '\' OR name_fr ILIKE $2 ESCAPE '\' OR code ILIKE $2 ESCAPE '\')"#;

pub async fn catalog(
    pool: &PgPool,
    city: City,
    codes: &[String],
    page: PageRequest,
) -> Result<Page<OfferKindView>> {
    let total: i64 = sqlx::query_scalar(
        r#"SELECT COUNT(*) FROM offer_kinds k
           JOIN city_offer_kinds c ON c.offer_kind = k.code AND c.city_id = $1 AND c.enabled
           WHERE k.active AND k.code = ANY($2)"#,
    )
    .bind(city.code())
    .bind(codes.to_vec())
    .fetch_one(pool)
    .await?;
    let sql = format!(
        r#"SELECT {COLUMNS} FROM offer_kinds k
           JOIN city_offer_kinds c ON c.offer_kind = k.code AND c.city_id = $1 AND c.enabled
           WHERE k.active AND k.code = ANY($2)
           ORDER BY k.sort_order, k.code LIMIT $3 OFFSET $4"#
    );
    let items = sqlx::query_as::<_, OfferKindView>(&sql)
        .bind(city.code())
        .bind(codes.to_vec())
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn list(
    pool: &PgPool,
    query: &OfferKindListQuery,
    active: Option<bool>,
    page: PageRequest,
) -> Result<Page<OfferKindView>> {
    let search = like_pattern(query.search.as_deref());
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) FROM offer_kinds {FILTER}"))
        .bind(active)
        .bind(&search)
        .fetch_one(pool)
        .await?;
    let sql = format!("SELECT {COLUMNS} FROM offer_kinds {FILTER} ORDER BY sort_order, code LIMIT $3 OFFSET $4");
    let items = sqlx::query_as::<_, OfferKindView>(&sql)
        .bind(active)
        .bind(&search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn find(pool: &PgPool, code: &str) -> Result<Option<OfferKindView>> {
    let sql = format!("SELECT {COLUMNS} FROM offer_kinds WHERE code = $1");
    Ok(sqlx::query_as::<_, OfferKindView>(&sql)
        .bind(code)
        .fetch_optional(pool)
        .await?)
}

pub async fn enabled_for_city(pool: &PgPool, city: City, codes: &[String]) -> Result<Vec<OfferKindView>> {
    let sql = format!(
        r#"SELECT {COLUMNS} FROM offer_kinds k
           JOIN city_offer_kinds c ON c.offer_kind = k.code AND c.city_id = $1 AND c.enabled
           WHERE k.active AND k.code = ANY($2)
           ORDER BY k.sort_order, k.code"#
    );
    Ok(sqlx::query_as::<_, OfferKindView>(&sql)
        .bind(city.code())
        .bind(codes.to_vec())
        .fetch_all(pool)
        .await?)
}
