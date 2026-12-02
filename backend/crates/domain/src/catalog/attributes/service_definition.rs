use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{ATTRIBUTES_WRITE, CATEGORIES_READ};
use serde_json::json;
use sqlx::{PgConnection, PgPool};

use super::queries_definition::{self as queries, DefinitionFilter};
use super::record::DefinitionRecord;
use super::types_definition::{
    AdminDefinitionDetail, AdminDefinitionItem, CreateDefinitionInput, DefinitionQuery, UpdateDefinitionInput,
};
use super::validators_definition as validators;
use crate::catalog::extract::search_pattern;
use crate::catalog::locale::{self, pick_or_empty};
use crate::catalog::messages::{
    ATTRIBUTE_DEPENDENCY_INVALID, ATTRIBUTE_GROUP_NOT_FOUND, ATTRIBUTE_NOT_FOUND, ATTRIBUTE_VERSION_CONFLICT,
    OPTION_SET_NOT_FOUND,
};
use crate::catalog::vocab::{contains, ValueType};

const STATUSES: &[&str] = &["ACTIVE", "RETIRED"];

pub async fn list(
    pool: &PgPool,
    actor: &Actor,
    query: DefinitionQuery,
    page: PageRequest,
    accept: Option<&str>,
) -> Result<Page<AdminDefinitionItem>> {
    actor.require_platform(CATEGORIES_READ)?;
    if query.status.as_deref().is_some_and(|status| !contains(STATUSES, status)) {
        return Err(validators::invalid("status"));
    }
    if query.value_type.as_deref().is_some_and(|value| ValueType::parse(value).is_none()) {
        return Err(validators::invalid("valueType"));
    }
    let lang = locale::resolve(query.lang.as_deref(), accept);
    let pattern = search_pattern(query.q.as_deref());
    let filter = DefinitionFilter {
        group_key: query.group_key.as_deref(),
        value_type: query.value_type.as_deref(),
        status: query.status.as_deref(),
        pattern: pattern.as_deref(),
    };
    let (rows, total) = queries::list(pool, &filter, page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut labels = queries::labels(pool, &ids).await?;
    let items = rows
        .into_iter()
        .map(|row| {
            let label = labels.remove(&row.id).map(|values| pick_or_empty(&values, &lang)).unwrap_or_default();
            row.into_item(label)
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn detail_view(pool: &PgPool, id: &str, lang: &str) -> Result<AdminDefinitionDetail> {
    let mut conn = pool.acquire().await?;
    let record = queries::find(&mut conn, id, false).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_NOT_FOUND))?;
    drop(conn);
    let translations = queries::translations(pool, id).await?;
    let labels = translations.iter().map(|item| (item.locale.clone(), item.label.clone())).collect();
    let label = pick_or_empty(&labels, lang);
    Ok(AdminDefinitionDetail { item: record.into_item(label), translations, mount_count: queries::mount_count(pool, id).await? })
}

pub async fn detail(pool: &PgPool, actor: &Actor, id: &str, lang: Option<&str>, accept: Option<&str>) -> Result<AdminDefinitionDetail> {
    actor.require_platform(CATEGORIES_READ)?;
    detail_view(pool, id, &locale::resolve(lang, accept)).await
}

async fn check_references(conn: &mut PgConnection, record: &DefinitionRecord) -> Result<()> {
    if !queries::group_exists(conn, &record.group_key).await? {
        return Err(Error::not_found(ATTRIBUTE_GROUP_NOT_FOUND));
    }
    if let Some(set) = &record.option_set_key {
        if !queries::option_set_exists(conn, set).await? {
            return Err(Error::not_found(OPTION_SET_NOT_FOUND));
        }
    }
    if let Some(parent) = &record.depends_on_key {
        let parent_type = queries::value_type_of(conn, parent).await?;
        if !parent_type.as_deref().and_then(ValueType::parse).is_some_and(ValueType::is_choice) {
            return Err(Error::bad_request(ATTRIBUTE_DEPENDENCY_INVALID));
        }
    }
    Ok(())
}

pub async fn create(pool: &PgPool, actor: &Actor, input: CreateDefinitionInput) -> Result<AdminDefinitionDetail> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    validators::key(input.key.trim())?;
    validators::translations(&input.translations, true)?;
    let record = DefinitionRecord::from_create(new_id("attr"), &input);
    validators::shape(&record)?;
    let mut tx = pool.begin().await?;
    check_references(&mut tx, &record).await?;
    queries::insert(&mut tx, &record).await?;
    queries::upsert_translations(&mut tx, &record.id, &input.translations).await?;
    let entry = AuditEntry {
        action: "attribute.create",
        resource_type: "attribute",
        resource_id: &record.id,
        reason: None,
        change: json!({ "key": record.key, "valueType": record.value_type }),
    };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    detail_view(pool, &record.id, "en").await
}

pub async fn update(pool: &PgPool, actor: &Actor, id: &str, input: UpdateDefinitionInput) -> Result<AdminDefinitionDetail> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    if let Some(items) = &input.translations {
        validators::translations(items, false)?;
    }
    if input.status.as_deref().is_some_and(|status| !contains(STATUSES, status)) {
        return Err(validators::invalid("status"));
    }
    let mut tx = pool.begin().await?;
    let mut record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_NOT_FOUND))?;
    record.apply(&input)?;
    validators::shape(&record)?;
    check_references(&mut tx, &record).await?;
    if queries::update(&mut tx, &record, input.expected_version).await? == 0 {
        return Err(Error::conflict(ATTRIBUTE_VERSION_CONFLICT));
    }
    if let Some(items) = &input.translations {
        queries::upsert_translations(&mut tx, id, items).await?;
    }
    let entry = AuditEntry {
        action: "attribute.update",
        resource_type: "attribute",
        resource_id: id,
        reason: None,
        change: json!({ "key": record.key, "status": record.status }),
    };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    detail_view(pool, id, "en").await
}

pub async fn retire(pool: &PgPool, actor: &Actor, id: &str) -> Result<AdminDefinitionDetail> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let mut record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_NOT_FOUND))?;
    if record.status != "RETIRED" {
        let version = record.version;
        record.status = "RETIRED".to_string();
        queries::update(&mut tx, &record, version).await?;
    }
    let entry = AuditEntry { action: "attribute.retire", resource_type: "attribute", resource_id: id, reason: None, change: json!({ "key": record.key }) };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    detail_view(pool, id, "en").await
}
