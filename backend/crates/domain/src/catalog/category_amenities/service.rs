use std::collections::HashSet;

use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::permissions::names::{CATEGORIES_READ, CATEGORIES_WRITE};
use serde_json::json;
use sqlx::PgPool;

use super::queries;
use super::types::{CategoryAmenitiesView, SetCategoryAmenitiesInput};
use crate::catalog::messages::{CATEGORY_AMENITY_UNKNOWN, CATEGORY_NOT_FOUND};

pub async fn allowed_for(pool: &PgPool, chain_ids: &[String]) -> Result<Option<HashSet<String>>> {
    Ok(queries::effective(pool, chain_ids).await?.map(|(_, codes)| codes.into_iter().collect()))
}

async fn view(pool: &PgPool, category_id: &str) -> Result<CategoryAmenitiesView> {
    let chain = queries::chain_ids(pool, category_id).await?;
    if chain.last().map(String::as_str) != Some(category_id) {
        return Err(Error::not_found(CATEGORY_NOT_FOUND));
    }
    let own = queries::own(pool, category_id).await?;
    let ancestors: Vec<String> = chain.iter().filter(|id| id.as_str() != category_id).cloned().collect();
    let (inherited_from, inherited) = match queries::effective(pool, &ancestors).await? {
        Some((from, codes)) => (Some(from), codes),
        None => (None, Vec::new()),
    };
    Ok(CategoryAmenitiesView { own, inherited, inherited_from, groups: queries::choices(pool).await? })
}

pub async fn get(pool: &PgPool, actor: &Actor, category_id: &str) -> Result<CategoryAmenitiesView> {
    actor.require_platform(CATEGORIES_READ)?;
    view(pool, category_id).await
}

pub async fn set(pool: &PgPool, actor: &Actor, category_id: &str, input: SetCategoryAmenitiesInput) -> Result<CategoryAmenitiesView> {
    actor.ensure_writable()?;
    actor.require_platform(CATEGORIES_WRITE)?;
    let mut codes: Vec<String> = input.codes.iter().map(|code| code.trim().to_string()).collect();
    codes.sort();
    codes.dedup();
    if queries::count_known(pool, &codes).await? != codes.len() as i64 {
        return Err(Error::bad_request(CATEGORY_AMENITY_UNKNOWN));
    }
    let mut tx = pool.begin().await?;
    let exists: Option<String> = sqlx::query_scalar("SELECT id FROM categories WHERE id = $1 FOR UPDATE")
        .bind(category_id)
        .fetch_optional(&mut *tx)
        .await?;
    if exists.is_none() {
        return Err(Error::not_found(CATEGORY_NOT_FOUND));
    }
    sqlx::query("DELETE FROM category_amenities WHERE category_id = $1").bind(category_id).execute(&mut *tx).await?;
    sqlx::query("INSERT INTO category_amenities (category_id, amenity_code) SELECT $1, UNNEST($2::text[])")
        .bind(category_id)
        .bind(&codes)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "category.amenities_set",
        resource_type: "category",
        resource_id: category_id,
        reason: None,
        change: json!({ "count": codes.len() }),
    })
    .await?;
    tx.commit().await?;
    view(pool, category_id).await
}
