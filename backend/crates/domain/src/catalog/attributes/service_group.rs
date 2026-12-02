use std::collections::HashSet;

use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{ATTRIBUTES_WRITE, CATEGORIES_READ};
use serde_json::json;
use sqlx::PgPool;

use super::queries_group::{self as queries, GroupRecord};
use super::types_group::{AdminGroupView, CreateGroupInput, GroupQuery, GroupTranslation, UpdateGroupInput};
use super::validators_definition::{invalid, is_key};
use crate::catalog::extract::search_pattern;
use crate::catalog::locale::{self, is_locale, pick_or_empty, BASE_LOCALE};
use crate::catalog::messages::{ATTRIBUTE_GROUP_NOT_FOUND, ATTRIBUTE_KEY_INVALID, ATTRIBUTE_TYPE_IMMUTABLE};

fn labels_valid(items: &[GroupTranslation], require_base: bool) -> Result<()> {
    let mut seen = HashSet::new();
    for item in items {
        if !is_locale(&item.locale) || !seen.insert(item.locale.as_str()) {
            return Err(invalid("locale"));
        }
        if !(1..=120).contains(&item.label.trim().chars().count()) {
            return Err(invalid("label"));
        }
    }
    if require_base && !seen.contains(BASE_LOCALE) {
        return Err(invalid("translations"));
    }
    Ok(())
}

fn view(record: GroupRecord, translations: Vec<GroupTranslation>, lang: &str) -> AdminGroupView {
    let labels = translations.iter().map(|item| (item.locale.clone(), item.label.clone())).collect();
    AdminGroupView {
        label: pick_or_empty(&labels, lang),
        id: record.id,
        key: record.key,
        position: record.position,
        status: record.status,
        translations,
    }
}

pub async fn list(pool: &PgPool, actor: &Actor, query: GroupQuery, page: PageRequest, accept: Option<&str>) -> Result<Page<AdminGroupView>> {
    actor.require_platform(CATEGORIES_READ)?;
    let lang = locale::resolve(query.lang.as_deref(), accept);
    let pattern = search_pattern(query.q.as_deref());
    let (rows, total) = queries::list(pool, pattern.as_deref(), page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut translations = queries::translations(pool, &ids).await?;
    let items = rows.into_iter().map(|row| {
        let items = translations.remove(&row.id).unwrap_or_default();
        view(row, items, &lang)
    });
    Ok(Page::new(items.collect(), total, page))
}

async fn view_by_id(pool: &PgPool, id: &str) -> Result<AdminGroupView> {
    let mut conn = pool.acquire().await?;
    let record = queries::find(&mut conn, id, false).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_GROUP_NOT_FOUND))?;
    drop(conn);
    let mut translations = queries::translations(pool, &[id.to_string()]).await?;
    Ok(view(record, translations.remove(id).unwrap_or_default(), "en"))
}

pub async fn create(pool: &PgPool, actor: &Actor, input: CreateGroupInput) -> Result<AdminGroupView> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    if !is_key(&input.key) {
        return Err(Error::bad_request(ATTRIBUTE_KEY_INVALID));
    }
    labels_valid(&input.translations, true)?;
    let position = input.position.unwrap_or(0);
    if position < 0 {
        return Err(invalid("position"));
    }
    let id = new_id("attrgrp");
    let mut tx = pool.begin().await?;
    queries::insert(&mut tx, &id, &input.key, position).await?;
    queries::upsert_translations(&mut tx, &id, &input.translations).await?;
    let entry = AuditEntry { action: "attribute_group.create", resource_type: "attribute_group", resource_id: &id, reason: None, change: json!({ "key": input.key }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    view_by_id(pool, &id).await
}

pub async fn update(pool: &PgPool, actor: &Actor, id: &str, input: UpdateGroupInput) -> Result<AdminGroupView> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    if let Some(items) = &input.translations {
        labels_valid(items, false)?;
    }
    if input.status.as_deref().is_some_and(|status| !matches!(status, "ACTIVE" | "RETIRED")) || input.position.is_some_and(|position| position < 0) {
        return Err(invalid("status"));
    }
    let mut tx = pool.begin().await?;
    let mut record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_GROUP_NOT_FOUND))?;
    if input.key.as_deref().is_some_and(|key| key != record.key) {
        return Err(Error::bad_request(ATTRIBUTE_TYPE_IMMUTABLE));
    }
    if let Some(position) = input.position {
        record.position = position;
    }
    if let Some(status) = input.status {
        record.status = status;
    }
    queries::update(&mut tx, id, record.position, &record.status).await?;
    if let Some(items) = &input.translations {
        queries::upsert_translations(&mut tx, id, items).await?;
    }
    let entry = AuditEntry { action: "attribute_group.update", resource_type: "attribute_group", resource_id: id, reason: None, change: json!({ "key": record.key, "status": record.status }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    view_by_id(pool, id).await
}

pub async fn retire(pool: &PgPool, actor: &Actor, id: &str) -> Result<AdminGroupView> {
    update(pool, actor, id, UpdateGroupInput { key: None, position: None, status: Some("RETIRED".to_string()), translations: None }).await
}
