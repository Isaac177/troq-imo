use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::outbox;
use kernel::permissions::names::PROPERTIES_MODERATE;
use serde_json::json;
use sqlx::{PgPool, Postgres, Transaction};

use super::field_rules::column;
use super::messages::{
    PROPERTY_TYPE_CODE_EXHAUSTED, PROPERTY_TYPE_FIELD_IN_USE, PROPERTY_TYPE_IN_USE,
    PROPERTY_TYPE_NOT_FOUND,
};
use super::queries;
use super::types::{PropertyTypeInput, PropertyTypeView};
use super::validation::{code_from_name, existing_code, validate};
use crate::properties::offer_kinds;

const MAX_CODE_ATTEMPTS: u32 = 99;

pub async fn create(pool: &PgPool, actor: &Actor, input: PropertyTypeInput) -> Result<PropertyTypeView> {
    actor.ensure_writable()?;
    actor.require_platform(PROPERTIES_MODERATE)?;
    let valid = validate(&input)?;
    offer_kinds::service::ensure_active(pool, &valid.offer_kinds).await?;
    let base = code_from_name(&valid.name_en)?;
    let mut tx = pool.begin().await?;
    let sort_order = match input.sort_order {
        Some(value) => value,
        None => sqlx::query_scalar::<_, i32>("SELECT COALESCE(MAX(sort_order), 0) + 10 FROM property_types")
            .fetch_one(&mut *tx)
            .await?,
    };
    let mut chosen = None;
    for number in 1..=MAX_CODE_ATTEMPTS {
        let candidate = if number == 1 { base.clone() } else { format!("{base}_{number}") };
        chosen = sqlx::query_scalar::<_, String>(
            r#"INSERT INTO property_types (code, name_en, name_fr, icon, sort_order, active, fields, required_fields)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (code) DO NOTHING RETURNING code"#,
        )
        .bind(&candidate)
        .bind(&valid.name_en)
        .bind(&valid.name_fr)
        .bind(&valid.icon)
        .bind(sort_order)
        .bind(input.active.unwrap_or(true))
        .bind(&valid.fields)
        .bind(&valid.required_fields)
        .fetch_optional(&mut *tx)
        .await?;
        if chosen.is_some() {
            break;
        }
    }
    let code = chosen.ok_or_else(|| Error::conflict(PROPERTY_TYPE_CODE_EXHAUSTED))?;
    link(&mut tx, &code, &valid.offer_kinds).await?;
    record(&mut tx, actor, "property_type.created", &code).await?;
    tx.commit().await?;
    queries::find(pool, &code)
        .await?
        .ok_or_else(|| Error::internal("created property type missing"))
}

pub async fn update(
    pool: &PgPool,
    actor: &Actor,
    code: &str,
    input: PropertyTypeInput,
) -> Result<PropertyTypeView> {
    actor.ensure_writable()?;
    actor.require_platform(PROPERTIES_MODERATE)?;
    let code = existing_code(code)?;
    let valid = validate(&input)?;
    offer_kinds::service::ensure_active(pool, &valid.offer_kinds).await?;
    let mut tx = pool.begin().await?;
    let current = sqlx::query_scalar::<_, Vec<String>>(
        "SELECT fields FROM property_types WHERE code = $1 FOR UPDATE",
    )
    .bind(&code)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| Error::not_found(PROPERTY_TYPE_NOT_FOUND))?;
    if input.active == Some(false) {
        let used: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM stay_properties WHERE property_type = $1 AND status <> 'ARCHIVED'",
        )
        .bind(&code)
        .fetch_one(&mut *tx)
        .await?;
        if used > 0 {
            return Err(Error::conflict(PROPERTY_TYPE_IN_USE)
                .with_params(json!({ "code": code, "properties": used })));
        }
    }
    for field in current.iter() {
        if valid.fields.contains(field) {
            continue;
        }
        let Some(column) = column(field) else { continue };
        let sql = format!(
            "SELECT COUNT(*) FROM stay_properties WHERE property_type = $1 AND status <> 'ARCHIVED' AND {column} IS NOT NULL"
        );
        let used: i64 = sqlx::query_scalar(&sql).bind(&code).fetch_one(&mut *tx).await?;
        if used > 0 {
            return Err(Error::conflict(PROPERTY_TYPE_FIELD_IN_USE)
                .with_params(json!({ "field": field, "properties": used })));
        }
    }
    let updated = sqlx::query(
        r#"UPDATE property_types SET name_en = $2, name_fr = $3, icon = $4,
           sort_order = COALESCE($5, sort_order), active = COALESCE($6, active), fields = $7,
           required_fields = $8, updated_at = now() WHERE code = $1"#,
    )
    .bind(&code)
    .bind(&valid.name_en)
    .bind(&valid.name_fr)
    .bind(&valid.icon)
    .bind(input.sort_order)
    .bind(input.active)
    .bind(&valid.fields)
    .bind(&valid.required_fields)
    .execute(&mut *tx)
    .await?;
    if updated.rows_affected() != 1 {
        return Err(Error::not_found(PROPERTY_TYPE_NOT_FOUND));
    }
    sqlx::query("DELETE FROM property_type_offer_kinds WHERE property_type = $1")
        .bind(&code)
        .execute(&mut *tx)
        .await?;
    link(&mut tx, &code, &valid.offer_kinds).await?;
    record(&mut tx, actor, "property_type.updated", &code).await?;
    tx.commit().await?;
    queries::find(pool, &code)
        .await?
        .ok_or_else(|| Error::internal("updated property type missing"))
}

async fn link(tx: &mut Transaction<'_, Postgres>, code: &str, kinds: &[String]) -> Result<()> {
    for kind in kinds {
        sqlx::query("INSERT INTO property_type_offer_kinds (property_type, offer_kind) VALUES ($1, $2)")
            .bind(code)
            .bind(kind)
            .execute(&mut **tx)
            .await?;
    }
    Ok(())
}

async fn record(
    tx: &mut Transaction<'_, Postgres>,
    actor: &Actor,
    action: &str,
    code: &str,
) -> Result<()> {
    audit::record(tx, &actor.audit(), AuditEntry {
        action,
        resource_type: "property_type",
        resource_id: code,
        reason: None,
        change: json!({ "code": code }),
    })
    .await?;
    outbox::enqueue(tx, actor.city, "property_type", code, action, json!({ "code": code })).await?;
    Ok(())
}
