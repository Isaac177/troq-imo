use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::permissions::names::CATEGORIES_WRITE;
use serde_json::json;
use sqlx::PgPool;

use super::row::CategoryRow;
use super::types::{
    AdminCategoryDetail, AdminCategoryItem, CreateCategoryInput, ReorderCategoriesInput, SetCategoryCitiesInput,
    UpdateCategoryInput,
};
use super::{consistency, queries, service_read, validators};
use crate::catalog::messages::{CATEGORY_HAS_CHILDREN, CATEGORY_NOT_FOUND, CITY_NOT_FOUND};

const MAX_LEVEL: i16 = 4;
const POSITION_STEP: i32 = 10;

fn blank(id: String, parent: Option<&CategoryRow>, slug: String, path: String) -> CategoryRow {
    CategoryRow {
        id,
        parent_id: parent.map(|row| row.id.clone()),
        slug,
        level: parent.map_or(1, |row| row.level + 1),
        path,
        position: 0,
        icon: validators::DEFAULT_ICON.to_string(),
        status: "ACTIVE".to_string(),
        listing_types: None,
        price_models: None,
        price_periods: None,
        expiry_days: None,
        photos_min: None,
        photos_max: None,
        moderation_level: None,
        contact_mode: None,
        seller_types: None,
        allows_wanted: None,
        vertical_modules: None,
        version: 1,
    }
}

pub async fn create(pool: &PgPool, actor: &Actor, input: CreateCategoryInput) -> Result<AdminCategoryDetail> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    let slug = validators::slug(&input.slug)?;
    let icon = validators::icon(input.icon.as_deref())?;
    let status = validators::create_status(input.status.as_deref())?;
    let position = input.position.map(validators::position).transpose()?;
    validators::translations(&input.translations, true)?;
    validators::rule_fields(&input.rules)?;
    let mut tx = pool.begin().await?;
    let parent = match &input.parent_id {
        Some(id) => Some(queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?),
        None => None,
    };
    if parent.as_ref().is_some_and(|row| row.level >= MAX_LEVEL || row.status == "RETIRED") {
        return Err(validators::invalid("parentId"));
    }
    if parent.is_none() {
        validators::root_fields_complete(&input.rules)?;
    }
    let path = parent.as_ref().map_or(slug.clone(), |row| format!("{}/{slug}", row.path));
    let mut row = blank(new_id("cat"), parent.as_ref(), slug, path);
    row.icon = icon;
    row.status = status;
    row.apply(&input.rules);
    let siblings = queries::sibling_ids(&mut tx, row.parent_id.as_deref()).await?;
    row.position = position.unwrap_or((siblings.len() as i32 + 1) * POSITION_STEP);
    let mut rows = match &row.parent_id {
        Some(parent_id) => queries::chain_rows(&mut tx, parent_id).await?,
        None => Vec::new(),
    };
    rows.push(row.clone());
    consistency::check_rows(&rows)?;
    queries::insert(&mut tx, &row).await?;
    queries::upsert_translations(&mut tx, &row.id, &input.translations).await?;
    if let Some(parent_id) = &row.parent_id {
        queries::copy_cities(&mut tx, &row.id, parent_id).await?;
    }
    let entry = AuditEntry {
        action: "category.create",
        resource_type: "category",
        resource_id: &row.id,
        reason: None,
        change: json!({ "path": row.path, "status": row.status }),
    };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    service_read::detail_view(pool, &row.id, "en").await
}

pub async fn update(pool: &PgPool, actor: &Actor, id: &str, input: UpdateCategoryInput) -> Result<AdminCategoryDetail> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    if let Some(items) = &input.translations {
        validators::translations(items, false)?;
    }
    if let Some(fields) = &input.rules {
        validators::rule_fields(fields)?;
    }
    if let Some(status) = &input.status {
        validators::update_status(status)?;
    }
    let mut tx = pool.begin().await?;
    let mut row = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    if let Some(icon) = &input.icon {
        row.icon = validators::icon(Some(icon))?;
    }
    if let Some(position) = input.position {
        row.position = validators::position(position)?;
    }
    if let Some(status) = input.status {
        row.status = status;
    }
    if let Some(fields) = &input.rules {
        row.apply(fields);
    }
    if let Some(names) = &input.inherit {
        row.inherit(names)?;
    }
    let mut rows = match &row.parent_id {
        Some(parent_id) => queries::chain_rows(&mut tx, parent_id).await?,
        None => Vec::new(),
    };
    rows.push(row.clone());
    let descendants = queries::subtree_rows(&mut tx, &row.path).await?;
    rows.extend(descendants.into_iter().filter(|candidate| candidate.id != row.id));
    consistency::check_rows(&rows)?;
    queries::update(&mut tx, &row, input.expected_version).await?;
    if let Some(items) = &input.translations {
        queries::upsert_translations(&mut tx, id, items).await?;
    }
    let entry = AuditEntry {
        action: "category.update",
        resource_type: "category",
        resource_id: id,
        reason: None,
        change: json!({ "status": row.status, "position": row.position, "icon": row.icon }),
    };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    service_read::detail_view(pool, id, "en").await
}

pub async fn reorder(pool: &PgPool, actor: &Actor, input: ReorderCategoriesInput) -> Result<Vec<AdminCategoryItem>> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let mut current = queries::sibling_ids(&mut tx, input.parent_id.as_deref()).await?;
    let mut requested = input.ids.clone();
    current.sort();
    requested.sort();
    if current != requested || requested.windows(2).any(|pair| pair[0] == pair[1]) {
        return Err(validators::invalid("ids"));
    }
    for (index, id) in input.ids.iter().enumerate() {
        queries::set_position(&mut tx, id, (index as i32 + 1) * POSITION_STEP).await?;
    }
    let entry = AuditEntry {
        action: "category.reorder",
        resource_type: "category",
        resource_id: input.parent_id.as_deref().unwrap_or("root"),
        reason: None,
        change: json!({ "ids": input.ids }),
    };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    let all = service_read::items(pool, None, None, None, "en").await?;
    Ok(all.into_iter().filter(|item| item.parent_id == input.parent_id).collect())
}

pub async fn set_cities(pool: &PgPool, actor: &Actor, id: &str, input: SetCategoryCitiesInput) -> Result<AdminCategoryDetail> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    let codes: Vec<String> = input.cities.iter().map(|item| item.city_code.clone()).collect();
    let mut distinct = codes.clone();
    distinct.sort();
    distinct.dedup();
    if codes.is_empty() || distinct.len() != codes.len() {
        return Err(validators::invalid("cities"));
    }
    let mut tx = pool.begin().await?;
    queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    if queries::known_cities(&mut tx, &codes).await?.len() != codes.len() {
        return Err(Error::not_found(CITY_NOT_FOUND));
    }
    for item in &input.cities {
        queries::set_city(&mut tx, id, &item.city_code, item.enabled).await?;
    }
    queries::touch(&mut tx, id).await?;
    let entry = AuditEntry {
        action: "category.cities",
        resource_type: "category",
        resource_id: id,
        reason: None,
        change: json!({ "cities": input.cities.iter().map(|item| json!({ "cityCode": item.city_code, "enabled": item.enabled })).collect::<Vec<_>>() }),
    };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    service_read::detail_view(pool, id, "en").await
}

pub async fn retire(pool: &PgPool, actor: &Actor, id: &str) -> Result<AdminCategoryDetail> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let mut row = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    if queries::has_active_children(&mut tx, id).await? {
        return Err(Error::conflict(CATEGORY_HAS_CHILDREN));
    }
    if row.status != "RETIRED" {
        let version = row.version;
        row.status = "RETIRED".to_string();
        queries::update(&mut tx, &row, version).await?;
    }
    let entry = AuditEntry { action: "category.retire", resource_type: "category", resource_id: id, reason: None, change: json!({}) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    service_read::detail_view(pool, id, "en").await
}
