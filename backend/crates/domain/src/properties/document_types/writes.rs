use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PROPERTIES_MODERATE;
use serde_json::json;
use sqlx::PgPool;

use super::messages::{DOCUMENT_TYPE_CODE_EXHAUSTED, DOCUMENT_TYPE_IN_USE, DOCUMENT_TYPE_NAME_INVALID, DOCUMENT_TYPE_NOT_FOUND};
use super::queries;
use super::types::{AdminDocumentTypeView, DocumentTypeInput, DocumentTypeListQuery};
use crate::properties::property_types::validation::{code_from_name, existing_code, status_filter};

const MAX_NAME_LENGTH: usize = 120;
const MAX_CODE_ATTEMPTS: u32 = 99;

fn name(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > MAX_NAME_LENGTH {
        return Err(Error::bad_request(DOCUMENT_TYPE_NAME_INVALID));
    }
    Ok(trimmed.to_string())
}

pub async fn list(pool: &PgPool, actor: &Actor, query: &DocumentTypeListQuery, page: PageRequest) -> Result<Page<AdminDocumentTypeView>> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let active = status_filter(query.status.as_deref())?;
    queries::list(pool, query, active, page).await
}

pub async fn create(pool: &PgPool, actor: &Actor, input: DocumentTypeInput) -> Result<AdminDocumentTypeView> {
    actor.ensure_writable()?;
    actor.require_platform(PROPERTIES_MODERATE)?;
    let name_en = name(&input.name_en)?;
    let name_fr = name(&input.name_fr)?;
    let base = code_from_name(&name_en)?;
    let mut tx = pool.begin().await?;
    let sort_order = match input.sort_order {
        Some(value) => value,
        None => sqlx::query_scalar::<_, i32>("SELECT COALESCE(MAX(sort_order), 0) + 10 FROM property_document_types")
            .fetch_one(&mut *tx)
            .await?,
    };
    let mut chosen = None;
    for number in 1..=MAX_CODE_ATTEMPTS {
        let candidate = if number == 1 { base.clone() } else { format!("{base}_{number}") };
        chosen = sqlx::query_scalar::<_, String>(
            r#"INSERT INTO property_document_types (code, name_en, name_fr, sort_order, active)
               VALUES ($1, $2, $3, $4, $5) ON CONFLICT (code) DO NOTHING RETURNING code"#,
        )
        .bind(&candidate)
        .bind(&name_en)
        .bind(&name_fr)
        .bind(sort_order)
        .bind(input.active.unwrap_or(true))
        .fetch_optional(&mut *tx)
        .await?;
        if chosen.is_some() {
            break;
        }
    }
    let code = chosen.ok_or_else(|| Error::conflict(DOCUMENT_TYPE_CODE_EXHAUSTED))?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "property_document_type.created",
        resource_type: "property_document_type",
        resource_id: &code,
        reason: None,
        change: json!({ "code": code }),
    })
    .await?;
    tx.commit().await?;
    queries::find(pool, &code).await?.ok_or_else(|| Error::internal("created document type missing"))
}

pub async fn update(pool: &PgPool, actor: &Actor, code: &str, input: DocumentTypeInput) -> Result<AdminDocumentTypeView> {
    actor.ensure_writable()?;
    actor.require_platform(PROPERTIES_MODERATE)?;
    let code = existing_code(code)?;
    let name_en = name(&input.name_en)?;
    let name_fr = name(&input.name_fr)?;
    let mut tx = pool.begin().await?;
    let exists: Option<String> = sqlx::query_scalar("SELECT code FROM property_document_types WHERE code = $1 FOR UPDATE")
        .bind(&code)
        .fetch_optional(&mut *tx)
        .await?;
    if exists.is_none() {
        return Err(Error::not_found(DOCUMENT_TYPE_NOT_FOUND));
    }
    if input.active == Some(false) {
        let used: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM assets WHERE document_type = $1 AND status <> 'ARCHIVED'")
            .bind(&code)
            .fetch_one(&mut *tx)
            .await?;
        if used > 0 {
            return Err(Error::conflict(DOCUMENT_TYPE_IN_USE).with_params(json!({ "code": code, "properties": used })));
        }
    }
    sqlx::query(
        r#"UPDATE property_document_types SET name_en = $2, name_fr = $3,
           sort_order = COALESCE($4, sort_order), active = COALESCE($5, active), updated_at = now() WHERE code = $1"#,
    )
    .bind(&code)
    .bind(&name_en)
    .bind(&name_fr)
    .bind(input.sort_order)
    .bind(input.active)
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "property_document_type.updated",
        resource_type: "property_document_type",
        resource_id: &code,
        reason: None,
        change: json!({ "code": code }),
    })
    .await?;
    tx.commit().await?;
    queries::find(pool, &code).await?.ok_or_else(|| Error::internal("updated document type missing"))
}
