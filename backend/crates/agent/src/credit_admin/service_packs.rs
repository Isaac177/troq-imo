use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::permissions::names::PLANS_MANAGE;
use serde_json::json;

use crate::messages::{AGENT_PACK_EXISTS, AGENT_PACK_NOT_FOUND};
use crate::purchases::types::{AgentAdminPackView, AgentPackUpdateInput};
use super::types::{AgentPackCreateInput, AgentPackOrderInput};
use super::validators;

const UNIQUE_VIOLATION: &str = "23505";

fn is_duplicate(error: &sqlx::Error) -> bool {
    error.as_database_error().and_then(|database| database.code()).is_some_and(|code| code == UNIQUE_VIOLATION)
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: AgentPackCreateInput) -> Result<AgentAdminPackView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let credits = validators::pack_credits(input.credits)?;
    let mut tx = kernel.db.pool().begin().await?;
    let next: i32 = sqlx::query_scalar("SELECT COALESCE(MAX(sort_order), 0) + 1 FROM agent_credit_packs").fetch_one(&mut *tx).await?;
    let inserted = sqlx::query_as::<_, AgentAdminPackView>("INSERT INTO agent_credit_packs (credits, active, sort_order) VALUES ($1, $2, $3) RETURNING credits, active, sort_order")
        .bind(credits)
        .bind(input.active.unwrap_or(true))
        .bind(next)
        .fetch_one(&mut *tx)
        .await;
    let pack = match inserted {
        Ok(pack) => pack,
        Err(error) if is_duplicate(&error) => return Err(Error::conflict(AGENT_PACK_EXISTS)),
        Err(error) => return Err(error.into()),
    };
    audit::record(&mut tx, &actor.audit(), AuditEntry { action: "agent_pack.create", resource_type: "agent_credit_pack", resource_id: &credits.to_string(), reason: None, change: json!({ "credits": credits, "active": pack.active }) }).await?;
    tx.commit().await?;
    Ok(pack)
}

pub async fn update(kernel: &Kernel, actor: &Actor, credits: i32, input: AgentPackUpdateInput) -> Result<AgentAdminPackView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let renamed = input.credits.map(validators::pack_credits).transpose()?;
    let mut tx = kernel.db.pool().begin().await?;
    let updated = sqlx::query_as::<_, AgentAdminPackView>(
        "UPDATE agent_credit_packs SET credits = COALESCE($2, credits), active = COALESCE($3, active), updated_at = now() WHERE credits = $1 RETURNING credits, active, sort_order",
    )
    .bind(credits)
    .bind(renamed)
    .bind(input.active)
    .fetch_optional(&mut *tx)
    .await;
    let pack = match updated {
        Ok(Some(pack)) => pack,
        Ok(None) => return Err(Error::not_found(AGENT_PACK_NOT_FOUND)),
        Err(error) if is_duplicate(&error) => return Err(Error::conflict(AGENT_PACK_EXISTS)),
        Err(error) => return Err(error.into()),
    };
    audit::record(&mut tx, &actor.audit(), AuditEntry { action: "agent_pack.update", resource_type: "agent_credit_pack", resource_id: &credits.to_string(), reason: None, change: json!({ "from": credits, "to": pack.credits, "active": pack.active }) }).await?;
    tx.commit().await?;
    Ok(pack)
}

pub async fn reorder(kernel: &Kernel, actor: &Actor, input: AgentPackOrderInput) -> Result<Vec<AgentAdminPackView>> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    validators::pack_order(&input.credits)?;
    let mut tx = kernel.db.pool().begin().await?;
    let known: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM agent_credit_packs WHERE credits = ANY($1)").bind(&input.credits).fetch_one(&mut *tx).await?;
    if known != input.credits.len() as i64 {
        return Err(Error::not_found(AGENT_PACK_NOT_FOUND));
    }
    sqlx::query("UPDATE agent_credit_packs p SET sort_order = o.position::int, updated_at = now() FROM unnest($1::int[]) WITH ORDINALITY AS o(credits, position) WHERE p.credits = o.credits")
        .bind(&input.credits)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE agent_credit_packs SET sort_order = sort_order + $1 WHERE NOT (credits = ANY($2))").bind(input.credits.len() as i32).bind(&input.credits).execute(&mut *tx).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry { action: "agent_pack.reorder", resource_type: "agent_credit_pack", resource_id: "all", reason: None, change: json!({ "order": input.credits }) }).await?;
    tx.commit().await?;
    let packs = sqlx::query_as::<_, AgentAdminPackView>("SELECT credits, active, sort_order FROM agent_credit_packs ORDER BY sort_order, credits").fetch_all(kernel.db.pool()).await?;
    Ok(packs)
}
