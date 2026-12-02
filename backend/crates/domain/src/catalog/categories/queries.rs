use std::collections::HashMap;

use kernel::error::{Error, Result};
use sqlx::{FromRow, PgConnection, PgPool};

use super::row::{CategoryRow, COLUMNS};
use super::types::{CategoryTranslationInput, CategoryTranslationView};
use crate::catalog::db::conflict_or;
use crate::catalog::messages::{CATEGORY_SLUG_TAKEN, CATEGORY_VERSION_CONFLICT};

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

pub async fn list(pool: &PgPool, status: Option<&str>, pattern: Option<&str>, id: Option<&str>) -> Result<Vec<ListRow>> {
    let rows = sqlx::query_as::<_, ListRow>(
        r#"SELECT c.id, c.parent_id, c.slug, c.path, c.level, c.icon, c.position, c.status, c.version,
                  (SELECT count(*) FROM categories ch WHERE ch.parent_id = c.id AND ch.status <> 'RETIRED') AS child_count,
                  ARRAY(SELECT cc.city_code FROM category_cities cc WHERE cc.category_id = c.id AND cc.enabled ORDER BY cc.city_code) AS cities
           FROM categories c
           WHERE ($1::text IS NULL OR c.status = $1)
             AND ($2::text IS NULL OR c.slug ILIKE $2 OR EXISTS (
                 SELECT 1 FROM category_translations t WHERE t.category_id = c.id AND t.name ILIKE $2))
             AND ($3::text IS NULL OR c.id = $3)
           ORDER BY c.level, c.position, c.id"#,
    )
    .bind(status)
    .bind(pattern)
    .bind(id)
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn find(conn: &mut PgConnection, id: &str, lock: bool) -> Result<Option<CategoryRow>> {
    let suffix = if lock { " FOR UPDATE" } else { "" };
    let row = sqlx::query_as::<_, CategoryRow>(&format!("SELECT {COLUMNS} FROM categories WHERE id = $1{suffix}"))
        .bind(id)
        .fetch_optional(conn)
        .await?;
    Ok(row)
}

pub async fn translations(pool: &PgPool, id: &str) -> Result<Vec<CategoryTranslationView>> {
    let rows = sqlx::query_as::<_, (String, String, Option<String>, Option<String>, Option<String>, Option<String>)>(
        r#"SELECT locale, name, short_name, description, seo_title, seo_description
           FROM category_translations WHERE category_id = $1 ORDER BY locale"#,
    )
    .bind(id)
    .fetch_all(pool)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(locale, name, short_name, description, seo_title, seo_description)| CategoryTranslationView {
            locale,
            name,
            short_name,
            description,
            seo_title,
            seo_description,
        })
        .collect())
}

pub async fn short_names(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, HashMap<String, String>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT category_id, locale, short_name FROM category_translations WHERE category_id = ANY($1) AND short_name IS NOT NULL",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut map: HashMap<String, HashMap<String, String>> = HashMap::new();
    for (id, locale, short_name) in rows {
        map.entry(id).or_default().insert(locale, short_name);
    }
    Ok(map)
}

pub async fn public_rows(pool: &PgPool, city: &str) -> Result<Vec<CategoryRow>> {
    let rows = sqlx::query_as::<_, CategoryRow>(&format!(
        r#"SELECT {COLUMNS} FROM categories c
           WHERE c.status = 'ACTIVE' AND EXISTS (
               SELECT 1 FROM category_cities cc WHERE cc.category_id = c.id AND cc.city_code = $1 AND cc.enabled)
           ORDER BY c.level, c.position, c.id"#
    ))
    .bind(city)
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn insert(conn: &mut PgConnection, row: &CategoryRow) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO categories (id, parent_id, slug, level, path, position, icon, status, listing_types, price_models,
               price_periods, expiry_days, photos_min, photos_max, moderation_level, contact_mode, seller_types,
               allows_wanted, vertical_modules)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)"#,
    )
    .bind(&row.id)
    .bind(&row.parent_id)
    .bind(&row.slug)
    .bind(row.level)
    .bind(&row.path)
    .bind(row.position)
    .bind(&row.icon)
    .bind(&row.status)
    .bind(&row.listing_types)
    .bind(&row.price_models)
    .bind(&row.price_periods)
    .bind(row.expiry_days)
    .bind(row.photos_min)
    .bind(row.photos_max)
    .bind(&row.moderation_level)
    .bind(&row.contact_mode)
    .bind(&row.seller_types)
    .bind(row.allows_wanted)
    .bind(&row.vertical_modules)
    .execute(conn)
    .await
    .map_err(|error| conflict_or(error, CATEGORY_SLUG_TAKEN))?;
    Ok(())
}

pub async fn update(conn: &mut PgConnection, row: &CategoryRow, expected_version: i32) -> Result<()> {
    let result = sqlx::query(
        r#"UPDATE categories SET position = $3, icon = $4, status = $5, listing_types = $6, price_models = $7,
               price_periods = $8, expiry_days = $9, photos_min = $10, photos_max = $11, moderation_level = $12,
               contact_mode = $13, seller_types = $14, allows_wanted = $15, vertical_modules = $16,
               version = version + 1, updated_at = now()
           WHERE id = $1 AND version = $2"#,
    )
    .bind(&row.id)
    .bind(expected_version)
    .bind(row.position)
    .bind(&row.icon)
    .bind(&row.status)
    .bind(&row.listing_types)
    .bind(&row.price_models)
    .bind(&row.price_periods)
    .bind(row.expiry_days)
    .bind(row.photos_min)
    .bind(row.photos_max)
    .bind(&row.moderation_level)
    .bind(&row.contact_mode)
    .bind(&row.seller_types)
    .bind(row.allows_wanted)
    .bind(&row.vertical_modules)
    .execute(conn)
    .await?;
    if result.rows_affected() == 0 {
        return Err(Error::conflict(CATEGORY_VERSION_CONFLICT));
    }
    Ok(())
}

pub async fn upsert_translations(conn: &mut PgConnection, id: &str, items: &[CategoryTranslationInput]) -> Result<()> {
    for item in items {
        sqlx::query(
            r#"INSERT INTO category_translations (category_id, locale, name, short_name, description, seo_title, seo_description)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT (category_id, locale) DO UPDATE SET name = EXCLUDED.name, short_name = EXCLUDED.short_name,
                   description = EXCLUDED.description, seo_title = EXCLUDED.seo_title, seo_description = EXCLUDED.seo_description"#,
        )
        .bind(id)
        .bind(&item.locale)
        .bind(item.name.trim())
        .bind(&item.short_name)
        .bind(&item.description)
        .bind(&item.seo_title)
        .bind(&item.seo_description)
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

pub async fn sibling_ids(conn: &mut PgConnection, parent_id: Option<&str>) -> Result<Vec<String>> {
    let ids = sqlx::query_scalar::<_, String>(
        "SELECT id FROM categories WHERE parent_id IS NOT DISTINCT FROM $1 AND status <> 'RETIRED' ORDER BY position, id",
    )
    .bind(parent_id)
    .fetch_all(conn)
    .await?;
    Ok(ids)
}

pub async fn set_position(conn: &mut PgConnection, id: &str, position: i32) -> Result<()> {
    sqlx::query("UPDATE categories SET position = $2, version = version + 1, updated_at = now() WHERE id = $1")
        .bind(id)
        .bind(position)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn has_active_children(conn: &mut PgConnection, id: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM categories WHERE parent_id = $1 AND status <> 'RETIRED')",
    )
    .bind(id)
    .fetch_one(conn)
    .await?;
    Ok(found)
}

pub async fn known_cities(conn: &mut PgConnection, codes: &[String]) -> Result<Vec<String>> {
    let found = sqlx::query_scalar::<_, String>("SELECT code FROM cities WHERE code = ANY($1)")
        .bind(codes)
        .fetch_all(conn)
        .await?;
    Ok(found)
}

pub async fn set_city(conn: &mut PgConnection, id: &str, city_code: &str, enabled: bool) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO category_cities (category_id, city_code, enabled) VALUES ($1, $2, $3)
           ON CONFLICT (category_id, city_code) DO UPDATE SET enabled = EXCLUDED.enabled"#,
    )
    .bind(id)
    .bind(city_code)
    .bind(enabled)
    .execute(conn)
    .await?;
    Ok(())
}

pub async fn touch(conn: &mut PgConnection, id: &str) -> Result<()> {
    sqlx::query("UPDATE categories SET version = version + 1, updated_at = now() WHERE id = $1")
        .bind(id)
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn chain_rows(conn: &mut PgConnection, parent_id: &str) -> Result<Vec<CategoryRow>> {
    let rows = sqlx::query_as::<_, CategoryRow>(&format!(
        r#"SELECT {COLUMNS} FROM categories
           WHERE (SELECT path FROM categories WHERE id = $1) = path
              OR (SELECT path FROM categories WHERE id = $1) LIKE path || '/%'
           ORDER BY level"#
    ))
    .bind(parent_id)
    .fetch_all(conn)
    .await?;
    Ok(rows)
}

pub async fn subtree_rows(conn: &mut PgConnection, path: &str) -> Result<Vec<CategoryRow>> {
    let rows = sqlx::query_as::<_, CategoryRow>(&format!(
        "SELECT {COLUMNS} FROM categories WHERE path = $1 OR path LIKE $1 || '/%' ORDER BY level, position, id"
    ))
    .bind(path)
    .fetch_all(conn)
    .await?;
    Ok(rows)
}

pub async fn copy_cities(conn: &mut PgConnection, id: &str, parent_id: &str) -> Result<()> {
    sqlx::query(
        "INSERT INTO category_cities (category_id, city_code, enabled) SELECT $1, city_code, enabled FROM category_cities WHERE category_id = $2",
    )
    .bind(id)
    .bind(parent_id)
    .execute(conn)
    .await?;
    Ok(())
}
