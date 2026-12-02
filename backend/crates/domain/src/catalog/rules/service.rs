use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{CATEGORIES_READ, CATEGORIES_WRITE};
use serde_json::json;
use sqlx::PgPool;

use super::queries::{self, RuleFilter};
use super::resolve;
use super::types::{CreateRuleInput, RuleQuery, RuleRecord, RuleView, UpdateRuleInput};
use super::validators;
use crate::catalog::extract::search_pattern;
use crate::catalog::messages::{CATEGORY_NOT_FOUND, CATEGORY_RULE_NOT_FOUND};
use crate::catalog::schema::queries as schema_queries;

async fn chain_ids(pool: &PgPool, category_id: &str) -> Result<Vec<String>> {
    let chain = schema_queries::chain(pool, category_id).await?;
    if chain.last().map(|row| row.id.as_str()) != Some(category_id) {
        return Err(Error::not_found(CATEGORY_NOT_FOUND));
    }
    Ok(chain.into_iter().map(|row| row.id).collect())
}

pub async fn effective_for(pool: &PgPool, category_id: &str) -> Result<Vec<RuleRecord>> {
    let ids = chain_ids(pool, category_id).await?;
    Ok(resolve::effective(&queries::chain_records(pool, &ids).await?))
}

pub async fn list(pool: &PgPool, actor: &Actor, category_id: &str, query: RuleQuery, page: PageRequest) -> Result<Page<RuleView>> {
    actor.require_platform(CATEGORIES_READ)?;
    let ids = chain_ids(pool, category_id).await?;
    let scope = if query.inherited == Some(true) { ids } else { vec![category_id.to_string()] };
    let pattern = search_pattern(query.q.as_deref());
    let filter = RuleFilter { rule_type: query.rule_type.as_deref(), status: query.status.as_deref(), pattern: pattern.as_deref() };
    let (rows, total) = queries::list(pool, &scope, &filter, page).await?;
    let record_ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut labels = queries::labels(pool, &record_ids).await?;
    let items = rows
        .into_iter()
        .map(|row| {
            let own = labels.remove(&row.id).unwrap_or_default();
            let inherited = row.category_id != category_id;
            RuleView::from_record(row, inherited, own)
        })
        .collect();
    Ok(Page::new(items, total, page))
}

async fn view(pool: &PgPool, record: RuleRecord) -> Result<RuleView> {
    let mut labels = queries::labels(pool, &[record.id.clone()]).await?;
    let own = labels.remove(&record.id).unwrap_or_default();
    Ok(RuleView::from_record(record, false, own))
}

pub async fn create(pool: &PgPool, actor: &Actor, category_id: &str, input: CreateRuleInput) -> Result<RuleView> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    if let Some(items) = &input.labels {
        validators::labels(items)?;
    }
    let mut record = RuleRecord {
        id: new_id("rule"),
        category_id: category_id.to_string(),
        rule_type: input.rule_type,
        locale: input.locale,
        value_text: input.value_text,
        min_value: input.min_value,
        max_value: input.max_value,
        action: input.action.unwrap_or_else(|| "FLAG".to_string()),
        status: "ACTIVE".to_string(),
        position: input.position.unwrap_or(0),
    };
    validators::shape(&mut record)?;
    let mut tx = pool.begin().await?;
    if !queries::category_exists(&mut tx, category_id).await? {
        return Err(Error::not_found(CATEGORY_NOT_FOUND));
    }
    queries::insert(&mut tx, &record).await?;
    if let Some(items) = &input.labels {
        queries::upsert_labels(&mut tx, &record.id, items).await?;
    }
    let change = json!({ "categoryId": category_id, "ruleType": record.rule_type, "action": record.action });
    let entry = AuditEntry { action: "category_rule.create", resource_type: "category_rule", resource_id: &record.id, reason: None, change };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    view(pool, record).await
}

pub async fn update(pool: &PgPool, actor: &Actor, id: &str, input: UpdateRuleInput) -> Result<RuleView> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    if let Some(items) = &input.labels {
        validators::labels(items)?;
    }
    let mut tx = pool.begin().await?;
    let mut record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(CATEGORY_RULE_NOT_FOUND))?;
    if input.value_text.is_some() {
        record.value_text = input.value_text;
    }
    if input.min_value.is_some() {
        record.min_value = input.min_value;
    }
    if input.max_value.is_some() {
        record.max_value = input.max_value;
    }
    if let Some(action) = input.action {
        record.action = action;
    }
    if let Some(status) = input.status {
        record.status = status;
    }
    if let Some(position) = input.position {
        record.position = position;
    }
    validators::shape(&mut record)?;
    queries::update(&mut tx, &record).await?;
    if let Some(items) = &input.labels {
        queries::upsert_labels(&mut tx, id, items).await?;
    }
    let change = json!({ "categoryId": record.category_id, "action": record.action, "status": record.status });
    let entry = AuditEntry { action: "category_rule.update", resource_type: "category_rule", resource_id: id, reason: None, change };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    view(pool, record).await
}

pub async fn delete(pool: &PgPool, actor: &Actor, id: &str) -> Result<RuleView> {
    actor.require_platform(CATEGORIES_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = pool.begin().await?;
    let record = queries::find(&mut tx, id, true).await?.ok_or_else(|| Error::not_found(CATEGORY_RULE_NOT_FOUND))?;
    queries::delete(&mut tx, id).await?;
    let change = json!({ "categoryId": record.category_id, "ruleType": record.rule_type });
    let entry = AuditEntry { action: "category_rule.delete", resource_type: "category_rule", resource_id: id, reason: None, change };
    audit::record(&mut tx, &actor.audit(), entry).await?;
    tx.commit().await?;
    Ok(RuleView::from_record(record, false, Vec::new()))
}
