use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::{self, NumberScope};
use kernel::permissions::names::PLANS_APPROVE;
use serde_json::json;

use crate::messages::{AGENT_ADJUST_EXCEEDS_BALANCE, AGENT_OWNER_NOT_FOUND};
use crate::pricing;
use super::queries_terms as queries;
use super::types::{AgentAdjustmentInput, AgentAdjustmentView};
use super::validators;

pub async fn adjust(kernel: &Kernel, actor: &Actor, input: AgentAdjustmentInput) -> Result<AgentAdjustmentView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_APPROVE)?;
    let pool = kernel.db.pool();
    let city = actor.city.code();
    queries::owner_in_city(pool, &input.owner_id, city).await?.ok_or_else(|| Error::not_found(AGENT_OWNER_NOT_FOUND))?;
    let mut tx = pool.begin().await?;
    sqlx::query("SELECT pg_advisory_xact_lock(hashtext($1))").bind(format!("{city}:{}", input.owner_id)).execute(&mut *tx).await?;
    let (own_price, _) = queries::owner_terms(&mut tx, &input.owner_id).await?;
    let price = own_price.map_or(pricing::platform(pool).await?.cdf_per_credit, i64::from);
    let adjustment = validators::adjustment(&input, price)?;
    let balance: i64 = sqlx::query_scalar("SELECT COALESCE(SUM(amount_cdf), 0)::bigint FROM agent_credit_ledger WHERE city_id = $1 AND owner_id = $2")
        .bind(city)
        .bind(&input.owner_id)
        .fetch_one(&mut *tx)
        .await?;
    if adjustment.remove && balance < adjustment.amount_cdf {
        return Err(Error::conflict(AGENT_ADJUST_EXCEEDS_BALANCE).with_params(json!({ "balanceCdf": balance })));
    }
    let sign = if adjustment.remove { -1 } else { 1 };
    let ledger_id = new_id("agent-led");
    let number = numbering::issue(&mut tx, NumberScope::LedgerEntry, actor.city).await?;
    sqlx::query("INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, credits, note, created_by, record_number) VALUES ($1, $2, $3, 'ADJUSTMENT', $4, $5, $6, $7, $8)")
        .bind(&ledger_id)
        .bind(city)
        .bind(&input.owner_id)
        .bind(sign * adjustment.amount_cdf)
        .bind((sign * adjustment.credits) as i32)
        .bind(&adjustment.reason)
        .bind(actor.user_id().as_str())
        .bind(number.value)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: if adjustment.remove { "agent_credits.remove" } else { "agent_credits.grant" },
        resource_type: "agent_credit_ledger",
        resource_id: &ledger_id,
        reason: Some(&adjustment.reason),
        change: json!({ "ownerId": input.owner_id, "credits": sign * adjustment.credits, "amountCdf": sign * adjustment.amount_cdf, "cdfPerCredit": price }),
    })
    .await?;
    tx.commit().await?;
    Ok(AgentAdjustmentView {
        ledger_id,
        record_number: number.display,
        owner_id: input.owner_id,
        credits: sign * adjustment.credits,
        amount_cdf: sign * adjustment.amount_cdf,
        cdf_per_credit: price,
        balance_cdf: balance + sign * adjustment.amount_cdf,
    })
}
