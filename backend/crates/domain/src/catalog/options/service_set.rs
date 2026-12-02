use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{CATEGORIES_READ, OPTIONS_WRITE};
use serde_json::json;
use sqlx::PgPool;

use super::queries;
use super::types::{AdminOptionSetItem, CreateOptionSetInput, OptionSetQuery, UpdateOptionSetInput};
use super::validators;
use crate::catalog::extract::search_pattern;
use crate::catalog::messages::{OPTION_SET_NOT_FOUND, OPTION_VERSION_CONFLICT};

pub async fn list(pool: &PgPool, actor: &Actor, query: OptionSetQuery, page: PageRequest) -> Result<Page<AdminOptionSetItem>> {
    actor.require_platform(CATEGORIES_READ)?;
    if let Some(status) = &query.status {
        validators::status(status)?;
    }
    let pattern = search_pattern(query.q.as_deref());
    let (items, total) = queries::list_sets(pool, query.status.as_deref(), pattern.as_deref(), page).await?;
    Ok(Page::new(items, total, page))
}

async fn reload(pool: &PgPool, key: &str) -> Result<AdminOptionSetItem> {
    let mut conn = pool.acquire().await?;
    queries::find_set(&mut conn, key, false).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))
}

pub async fn create(pool: &PgPool, actor: &Actor, input: CreateOptionSetInput) -> Result<AdminOptionSetItem> {
    actor.require_platform(OPTIONS_WRITE)?;
    actor.ensure_writable()?;
    validators::set_key(&input.key)?;
    let id = new_id("optset");
    let mut tx = pool.begin().await?;
    queries::insert_set(&mut tx, &id, &input.key).await?;
    let entry = AuditEntry { action: "option_set.create", resource_type: "option_set", resource_id: &id, reason: None, change: json!({ "key": input.key }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    reload(pool, &input.key).await
}

pub async fn update(pool: &PgPool, actor: &Actor, key: &str, input: UpdateOptionSetInput) -> Result<AdminOptionSetItem> {
    actor.require_platform(OPTIONS_WRITE)?;
    actor.ensure_writable()?;
    validators::status(&input.status)?;
    let mut tx = pool.begin().await?;
    let set = queries::find_set(&mut tx, key, true).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))?;
    if queries::update_set(&mut tx, &set.id, &input.status, input.expected_version).await? == 0 {
        return Err(Error::conflict(OPTION_VERSION_CONFLICT));
    }
    let entry = AuditEntry { action: "option_set.update", resource_type: "option_set", resource_id: &set.id, reason: None, change: json!({ "key": key, "status": input.status }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    reload(pool, key).await
}

pub async fn retire(pool: &PgPool, actor: &Actor, key: &str) -> Result<AdminOptionSetItem> {
    let mut conn = pool.acquire().await?;
    let set = queries::find_set(&mut conn, key, false).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))?;
    drop(conn);
    update(pool, actor, key, UpdateOptionSetInput { expected_version: set.version, status: "RETIRED".to_string() }).await
}
