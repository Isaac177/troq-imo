use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::TRUST_MANAGE;
use serde_json::json;
use sqlx::PgPool;

use super::messages::{REASON_CATEGORY_UNKNOWN, REASON_CODE_EXHAUSTED, REASON_CODE_INVALID, REASON_NAME_INVALID, REASON_NOT_FOUND, REASON_STATUS_INVALID};
use super::reasons_queries as queries;
use super::reasons_types::{AdminReasonView, ReasonInput};

const MAX_NAME_LENGTH: usize = 120;
const MAX_BASE_LENGTH: usize = 34;
const MAX_ATTEMPTS: u32 = 99;

fn name(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > MAX_NAME_LENGTH {
        return Err(Error::bad_request(REASON_NAME_INVALID));
    }
    Ok(trimmed.to_string())
}

fn status_filter(status: Option<&str>) -> Result<Option<bool>> {
    match status.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some("ACTIVE") => Ok(Some(true)),
        Some("RETIRED") => Ok(Some(false)),
        Some(_) => Err(Error::bad_request(REASON_STATUS_INVALID)),
    }
}

fn code_from_name(value: &str) -> Result<String> {
    let mut code = String::new();
    for character in value.trim().chars() {
        if character.is_ascii_alphanumeric() {
            code.push(character.to_ascii_uppercase());
        } else if !code.ends_with('_') && !code.is_empty() {
            code.push('_');
        }
    }
    let code: String = code.trim_end_matches('_').chars().take(MAX_BASE_LENGTH).collect();
    let code = code.trim_end_matches('_').to_string();
    if code.len() >= 2 && code.chars().next().is_some_and(|c| c.is_ascii_uppercase()) {
        Ok(code)
    } else {
        Err(Error::bad_request(REASON_CODE_INVALID))
    }
}

fn existing_code(value: &str) -> Result<String> {
    let trimmed = value.trim();
    let valid = (2..=40).contains(&trimmed.len())
        && trimmed.chars().next().is_some_and(|c| c.is_ascii_uppercase())
        && trimmed.chars().all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_');
    if valid { Ok(trimmed.to_string()) } else { Err(Error::bad_request(REASON_CODE_INVALID)) }
}

async fn path_for(pool: &PgPool, category_id: Option<&str>) -> Result<Option<String>> {
    match category_id.map(str::trim).filter(|value| !value.is_empty()) {
        None => Ok(None),
        Some(id) => queries::category_path(pool, id).await?.map(Some).ok_or_else(|| Error::bad_request(REASON_CATEGORY_UNKNOWN)),
    }
}

pub async fn list(pool: &PgPool, actor: &Actor, search: Option<String>, status: Option<String>, page: PageRequest) -> Result<Page<AdminReasonView>> {
    actor.require_platform(TRUST_MANAGE)?;
    let active = status_filter(status.as_deref())?;
    let pattern = search.as_deref().map(str::trim).filter(|value| !value.is_empty()).map(|value| {
        format!("%{}%", value.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_"))
    });
    queries::list(pool, active, pattern.as_deref(), page).await
}

pub async fn create(pool: &PgPool, actor: &Actor, input: ReasonInput) -> Result<AdminReasonView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    let name_en = name(&input.name_en)?;
    let name_fr = name(&input.name_fr)?;
    let base = code_from_name(&name_en)?;
    let path = path_for(pool, input.category_id.as_deref()).await?;
    let mut tx = pool.begin().await?;
    let position = match input.position {
        Some(value) if value >= 0 => value,
        _ => sqlx::query_scalar::<_, i32>("SELECT COALESCE(MAX(position) FILTER (WHERE position < 900), 0) + 10 FROM report_reasons")
            .fetch_one(&mut *tx)
            .await?,
    };
    let mut chosen = None;
    for number in 1..=MAX_ATTEMPTS {
        let candidate = if number == 1 { base.clone() } else { format!("{base}_{number}") };
        chosen = sqlx::query_scalar::<_, String>(
            r#"INSERT INTO report_reasons (code, name_en, name_fr, category_path, position, active)
               VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (code) DO NOTHING RETURNING code"#,
        )
        .bind(&candidate)
        .bind(&name_en)
        .bind(&name_fr)
        .bind(&path)
        .bind(position)
        .bind(input.active.unwrap_or(true))
        .fetch_optional(&mut *tx)
        .await?;
        if chosen.is_some() {
            break;
        }
    }
    let code = chosen.ok_or_else(|| Error::conflict(REASON_CODE_EXHAUSTED))?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "report_reason.created",
        resource_type: "report_reason",
        resource_id: &code,
        reason: None,
        change: json!({ "code": code }),
    })
    .await?;
    tx.commit().await?;
    queries::find(pool, &code).await?.ok_or_else(|| Error::internal("created report reason missing"))
}

pub async fn update(pool: &PgPool, actor: &Actor, code: &str, input: ReasonInput) -> Result<AdminReasonView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    let code = existing_code(code)?;
    let name_en = name(&input.name_en)?;
    let name_fr = name(&input.name_fr)?;
    let path = path_for(pool, input.category_id.as_deref()).await?;
    let mut tx = pool.begin().await?;
    let updated = sqlx::query(
        r#"UPDATE report_reasons SET name_en = $2, name_fr = $3, category_path = $4,
           position = COALESCE($5, position), active = COALESCE($6, active), updated_at = now() WHERE code = $1"#,
    )
    .bind(&code)
    .bind(&name_en)
    .bind(&name_fr)
    .bind(&path)
    .bind(input.position.filter(|value| *value >= 0))
    .bind(input.active)
    .execute(&mut *tx)
    .await?;
    if updated.rows_affected() != 1 {
        return Err(Error::not_found(REASON_NOT_FOUND));
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "report_reason.updated",
        resource_type: "report_reason",
        resource_id: &code,
        reason: None,
        change: json!({ "code": code }),
    })
    .await?;
    tx.commit().await?;
    queries::find(pool, &code).await?.ok_or_else(|| Error::internal("updated report reason missing"))
}
