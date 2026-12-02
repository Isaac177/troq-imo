use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{ATTRIBUTES_WRITE, CATEGORIES_READ};
use serde_json::json;
use sqlx::{PgConnection, PgPool};

use super::queries_definition as definitions;
use super::queries_mount as queries;
use super::record_mount::MountRecord;
use super::types_mount::{CreateMountInput, MountView, UpdateMountInput};
use super::validators_definition::invalid;
use super::validators_mount::{self as validators, MAX_CARD_ATTRIBUTES};
use crate::catalog::locale;
use crate::catalog::messages::{
    ATTRIBUTE_GROUP_NOT_FOUND, ATTRIBUTE_MOUNT_NOT_FOUND, ATTRIBUTE_NOT_FOUND, CATEGORY_NOT_FOUND, OPTION_SET_NOT_FOUND,
};

pub async fn list(pool: &PgPool, actor: &Actor, category_id: &str, lang: Option<&str>, accept: Option<&str>, page: PageRequest) -> Result<Page<MountView>> {
    actor.require_platform(CATEGORIES_READ)?;
    let lang = locale::resolve(lang, accept);
    let (rows, total) = queries::list(pool, category_id, &lang, page).await?;
    Ok(Page::new(rows.into_iter().map(MountRecord::into_view).collect(), total, page))
}

async fn check_override_set(conn: &mut PgConnection, record: &MountRecord) -> Result<()> {
    if let Some(set) = validators::override_option_set(record) {
        if !definitions::option_set_exists(conn, set).await? {
            return Err(Error::not_found(OPTION_SET_NOT_FOUND));
        }
    }
    Ok(())
}

async fn check_card_limit(conn: &mut PgConnection, category_id: &str) -> Result<()> {
    if queries::card_count(conn, category_id).await? > MAX_CARD_ATTRIBUTES {
        return Err(invalid("showOnCard"));
    }
    Ok(())
}

pub async fn create(pool: &PgPool, actor: &Actor, category_id: &str, input: CreateMountInput) -> Result<MountView> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    let mut record = MountRecord::from_create(new_id("catattr"), category_id, &input);
    validators::target(&record)?;
    let mut tx = pool.begin().await?;
    if !queries::category_exists(&mut tx, category_id).await? {
        return Err(Error::not_found(CATEGORY_NOT_FOUND));
    }
    if let Some(key) = &record.attribute_key {
        record.attribute_type = Some(queries::attribute_type(&mut tx, key).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_NOT_FOUND))?);
    }
    if let Some(group) = &record.group_key {
        if !definitions::group_exists(&mut tx, group).await? {
            return Err(Error::not_found(ATTRIBUTE_GROUP_NOT_FOUND));
        }
    }
    validators::shape(&mut record)?;
    check_override_set(&mut tx, &record).await?;
    queries::insert(&mut tx, &record).await?;
    check_card_limit(&mut tx, category_id).await?;
    let change = json!({ "categoryId": category_id, "attributeKey": record.attribute_key, "groupKey": record.group_key, "excluded": record.excluded });
    let entry = AuditEntry { action: "category_attribute.create", resource_type: "category_attribute", resource_id: &record.id, reason: None, change };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    let created = queries::find(&mut tx, &record.id, false).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_MOUNT_NOT_FOUND))?;
    tx.commit().await?;
    Ok(created.into_view())
}

pub async fn update(pool: &PgPool, actor: &Actor, id: &str, input: UpdateMountInput) -> Result<MountView> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let mut record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_MOUNT_NOT_FOUND))?;
    record.apply(&input)?;
    validators::shape(&mut record)?;
    check_override_set(&mut tx, &record).await?;
    queries::update(&mut tx, &record).await?;
    check_card_limit(&mut tx, &record.category_id).await?;
    let change = json!({ "categoryId": record.category_id, "required": record.required, "excluded": record.excluded });
    let entry = AuditEntry { action: "category_attribute.update", resource_type: "category_attribute", resource_id: id, reason: None, change };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    let updated = queries::find(&mut tx, id, false).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_MOUNT_NOT_FOUND))?;
    tx.commit().await?;
    Ok(updated.into_view())
}

pub async fn delete(pool: &PgPool, actor: &Actor, id: &str) -> Result<MountView> {
    actor.require_platform(ATTRIBUTES_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(ATTRIBUTE_MOUNT_NOT_FOUND))?;
    queries::delete(&mut tx, id).await?;
    let change = json!({ "categoryId": record.category_id, "attributeKey": record.attribute_key, "groupKey": record.group_key });
    let entry = AuditEntry { action: "category_attribute.delete", resource_type: "category_attribute", resource_id: id, reason: None, change };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    Ok(record.into_view())
}
