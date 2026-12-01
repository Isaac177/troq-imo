use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::{self, NumberScope};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{PLANS_APPROVE, PLANS_MANAGE};
use serde_json::json;

use crate::messages::*;
use super::notify;
use super::queries;
use super::types::*;
use super::validators::{self, Decision};

pub async fn list(kernel: &Kernel, actor: &Actor, query: AgentPurchaseAdminQuery, page: PageRequest) -> Result<Page<AgentPurchaseView>> {
    actor.require_platform(PLANS_APPROVE)?;
    let status = validators::status(query.status.as_deref())?;
    let search = query.q.as_deref().map(str::trim).filter(|value| !value.is_empty() && value.chars().count() <= 80);
    let (rows, total) = queries::list(kernel.db.pool(), actor.city.code(), None, status, search, page).await?;
    Ok(Page::new(rows, total, page))
}

pub async fn decide(kernel: &Kernel, actor: &Actor, purchase_id: &str, input: AgentPurchaseDecisionInput) -> Result<AgentPurchaseDecisionView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_APPROVE)?;
    let (decision, reason) = validators::decision(&input.decision, input.reason.as_deref())?;
    let payment_ref = validators::payment_ref(input.payment_ref.as_deref());
    let mut tx = kernel.db.pool().begin().await?;
    let (owner_id, city, status, amount, version, credits) = queries::lock(&mut tx, purchase_id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))?;
    if city != actor.city.code() {
        return Err(Error::not_found(AGENT_PURCHASE_NOT_FOUND));
    }
    if version != input.expected_version {
        return Err(Error::conflict(AGENT_PURCHASE_VERSION_CONFLICT));
    }
    if status != PENDING {
        return Err(Error::conflict(AGENT_PURCHASE_STATE_INVALID).with_params(json!({ "status": status })));
    }
    let next = if decision == Decision::Complete { COMPLETED } else { FAILED };
    let ledger_id = if decision == Decision::Complete { Some(new_id("agent-led")) } else { None };
    if let Some(id) = ledger_id.as_deref() {
        let number = numbering::issue(&mut tx, NumberScope::LedgerEntry, actor.city).await?;
        sqlx::query("INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, credits, created_by, record_number) VALUES ($1, $2, $3, 'TOPUP', $4, $5, $6, $7)")
            .bind(id)
            .bind(&city)
            .bind(&owner_id)
            .bind(amount)
            .bind(credits)
            .bind(actor.user_id().as_str())
            .bind(number.value)
            .execute(&mut *tx)
            .await?;
    }
    sqlx::query(
        "UPDATE agent_credit_purchases SET status = $2, payment_ref = COALESCE($3, payment_ref), reason = $4, ledger_id = $5, decided_by = $6, decided_at = now(), version = version + 1, updated_at = now() WHERE id = $1",
    )
    .bind(purchase_id)
    .bind(next)
    .bind(payment_ref.as_deref())
    .bind(reason.as_deref())
    .bind(ledger_id.as_deref())
    .bind(actor.user_id().as_str())
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent_credit_purchase.decide",
        resource_type: "agent_credit_purchase",
        resource_id: purchase_id,
        reason: reason.as_deref(),
        change: json!({ "from": PENDING, "to": next, "ownerId": owner_id, "amountCdf": amount, "ledgerId": ledger_id }),
    })
    .await?;
    notify::decision(&mut tx, actor.city, notify::Decided { purchase_id, owner_id: &owner_id, credits, amount_cdf: amount, reason: reason.as_deref(), completed: decision == Decision::Complete }).await?;
    tx.commit().await?;
    Ok(AgentPurchaseDecisionView { id: purchase_id.to_string(), status: next.to_string(), version: version + 1, ledger_id })
}

pub async fn packs(kernel: &Kernel, actor: &Actor) -> Result<Vec<AgentAdminPackView>> {
    actor.require_platform(PLANS_MANAGE)?;
    queries::all_packs(kernel.db.pool()).await
}
