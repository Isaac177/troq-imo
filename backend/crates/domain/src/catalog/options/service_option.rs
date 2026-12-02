use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{CATEGORIES_READ, OPTIONS_WRITE};
use serde_json::json;
use sqlx::{PgConnection, PgPool};

use super::queries::{self, labels_for, upsert_labels};
use super::queries_option::{self as rows, OptionRow};
use super::types::{AdminOptionItem, AdminOptionQuery, CreateOptionInput, OptionLabel, UpdateOptionInput};
use super::validators;
use crate::catalog::extract::search_pattern;
use crate::catalog::locale;
use crate::catalog::messages::{OPTION_NOT_FOUND, OPTION_SET_NOT_FOUND};

const MAX_DEPTH: usize = 8;

fn item(row: OptionRow, labels: Vec<OptionLabel>) -> AdminOptionItem {
    AdminOptionItem {
        id: row.id,
        code: row.code,
        parent_set_key: row.parent_set_key,
        parent_code: row.parent_code,
        position: row.position,
        status: row.status,
        meta: row.meta,
        label: row.label,
        labels,
    }
}

pub async fn list(
    pool: &PgPool,
    actor: &Actor,
    set_key: &str,
    query: AdminOptionQuery,
    page: PageRequest,
    accept: Option<&str>,
) -> Result<Page<AdminOptionItem>> {
    actor.require_platform(CATEGORIES_READ)?;
    if let Some(status) = &query.status {
        validators::status(status)?;
    }
    let mut conn = pool.acquire().await?;
    queries::find_set(&mut conn, set_key, false).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))?;
    drop(conn);
    let lang = locale::resolve(query.lang.as_deref(), accept);
    let pattern = search_pattern(query.q.as_deref());
    let (found, total) = rows::list(pool, set_key, &lang, query.parent.as_deref(), pattern.as_deref(), query.status.as_deref(), page).await?;
    let ids: Vec<String> = found.iter().map(|row| row.id.clone()).collect();
    let mut labels = labels_for(pool, &ids).await?;
    let items = found
        .into_iter()
        .map(|row| {
            let own = labels.remove(&row.id).unwrap_or_default();
            item(row, own)
        })
        .collect();
    Ok(Page::new(items, total, page))
}

async fn reload(pool: &PgPool, id: &str) -> Result<AdminOptionItem> {
    let mut conn = pool.acquire().await?;
    let row = rows::find(&mut conn, id, false).await?.ok_or_else(|| Error::not_found(OPTION_NOT_FOUND))?;
    drop(conn);
    let mut labels = labels_for(pool, &[id.to_string()]).await?;
    Ok(item(row, labels.remove(id).unwrap_or_default()))
}

async fn parent_id(conn: &mut PgConnection, set_key: &str, parent_set_key: Option<&str>, parent_code: Option<&str>) -> Result<Option<String>> {
    match (parent_set_key, parent_code) {
        (_, None) if parent_set_key.is_some() => Err(validators::invalid("parentCode")),
        (_, None) => Ok(None),
        (key, Some(code)) => {
            validators::code(code)?;
            let found = rows::resolve_parent(conn, key.unwrap_or(set_key), code).await?;
            found.map(Some).ok_or_else(|| Error::not_found(OPTION_NOT_FOUND))
        }
    }
}

async fn reject_cycle(conn: &mut PgConnection, id: &str, parent: Option<&str>) -> Result<()> {
    let mut cursor = parent.map(str::to_string);
    for _ in 0..MAX_DEPTH {
        let Some(current) = cursor else { return Ok(()) };
        if current == id {
            return Err(validators::invalid("parentCode"));
        }
        cursor = rows::parent_id_of(conn, &current).await?;
    }
    if cursor.is_some() {
        return Err(validators::invalid("parentCode"));
    }
    Ok(())
}

pub async fn create(pool: &PgPool, actor: &Actor, set_key: &str, input: CreateOptionInput) -> Result<AdminOptionItem> {
    actor.require_platform(OPTIONS_WRITE)?;
    actor.ensure_writable()?;
    validators::code(&input.code)?;
    validators::labels(&input.labels, true)?;
    let position = validators::position(input.position)?;
    let meta = validators::meta(input.meta.as_ref())?;
    let mut tx = pool.begin().await?;
    let set = queries::find_set(&mut tx, set_key, true).await?.ok_or_else(|| Error::not_found(OPTION_SET_NOT_FOUND))?;
    let parent = parent_id(&mut tx, set_key, input.parent_set_key.as_deref(), input.parent_code.as_deref()).await?;
    let id = new_id("opt");
    rows::insert(&mut tx, &id, &set.id, parent.as_deref(), &input.code, position, &meta).await?;
    upsert_labels(&mut tx, &id, &input.labels).await?;
    queries::touch_set(&mut tx, &set.id).await?;
    let entry = AuditEntry { action: "option.create", resource_type: "option", resource_id: &id, reason: None, change: json!({ "set": set_key, "code": input.code }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    reload(pool, &id).await
}

pub async fn update(pool: &PgPool, actor: &Actor, id: &str, input: UpdateOptionInput) -> Result<AdminOptionItem> {
    actor.require_platform(OPTIONS_WRITE)?;
    actor.ensure_writable()?;
    if let Some(items) = &input.labels {
        validators::labels(items, false)?;
    }
    if let Some(status) = &input.status {
        validators::status(status)?;
    }
    let mut tx = pool.begin().await?;
    let row = rows::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(OPTION_NOT_FOUND))?;
    if input.code.as_deref().is_some_and(|code| code != row.code) {
        return Err(validators::invalid("code"));
    }
    let current_parent = rows::parent_id_of(&mut tx, id).await?;
    let parent = if input.clear_parent == Some(true) {
        None
    } else if input.parent_code.is_some() {
        parent_id(&mut tx, &row.set_key, input.parent_set_key.as_deref(), input.parent_code.as_deref()).await?
    } else {
        current_parent
    };
    reject_cycle(&mut tx, id, parent.as_deref()).await?;
    let position = match input.position {
        Some(value) => validators::position(Some(value))?,
        None => row.position,
    };
    let meta = match &input.meta {
        Some(value) => validators::meta(Some(value))?,
        None => row.meta.clone(),
    };
    let status = input.status.clone().unwrap_or_else(|| row.status.clone());
    rows::update(&mut tx, id, parent.as_deref(), position, &status, &meta).await?;
    if let Some(items) = &input.labels {
        upsert_labels(&mut tx, id, items).await?;
    }
    queries::touch_set(&mut tx, &row.set_id).await?;
    let entry = AuditEntry { action: "option.update", resource_type: "option", resource_id: id, reason: None, change: json!({ "set": row.set_key, "code": row.code, "status": status }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    reload(pool, id).await
}

pub async fn retire(pool: &PgPool, actor: &Actor, id: &str) -> Result<AdminOptionItem> {
    let input = UpdateOptionInput {
        code: None,
        parent_set_key: None,
        parent_code: None,
        clear_parent: None,
        position: None,
        status: Some("RETIRED".to_string()),
        meta: None,
        labels: None,
    };
    update(pool, actor, id, input).await
}
