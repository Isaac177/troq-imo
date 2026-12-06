use domain::billing::topups::pay::{PayClient, PayRequest};
use domain::currency_rates::{convert, quote};
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::{self, NumberScope};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{PLANS_PURCHASE, PLANS_READ};
use serde_json::json;

use crate::credits;
use crate::messages::*;
use super::queries;
use super::range::DayRange;
use super::settle;
use super::types::*;
use super::validators;

fn member(actor: &Actor, owner_id: &str, permission: &str) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(AGENT_PURCHASE_NOT_FOUND));
    }
    actor.require_scoped(permission, Some(owner_id), None)
}

pub async fn packs(kernel: &Kernel, actor: &Actor, query: AgentPackQuery) -> Result<AgentCreditOffersView> {
    member(actor, &query.owner_id, PLANS_READ)?;
    let pool = kernel.db.pool();
    let terms = credits::terms(pool, &query.owner_id).await?;
    let packs = queries::active_packs(pool).await?.into_iter().map(|credits| AgentCreditPackView { credits, amount_cdf: i64::from(credits) * terms.cdf_per_credit, cdf_per_credit: terms.cdf_per_credit }).collect();
    Ok(AgentCreditOffersView { packs, min_credits: MIN_CREDITS, max_credits: MAX_CREDITS, cdf_per_credit: terms.cdf_per_credit, tokens_per_credit: terms.tokens_per_credit })
}

pub async fn list(kernel: &Kernel, actor: &Actor, query: AgentPurchaseQuery, page: PageRequest) -> Result<Page<AgentPurchaseView>> {
    member(actor, &query.owner_id, PLANS_READ)?;
    let status = validators::status(query.status.as_deref())?;
    let (rows, total) = queries::list(kernel.db.pool(), actor.city.code(), Some(&query.owner_id), status, None, &DayRange::default(), page).await?;
    Ok(Page::new(rows, total, page))
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: AgentPurchaseInput) -> Result<AgentPurchaseView> {
    actor.ensure_writable()?;
    member(actor, &input.owner_id, PLANS_PURCHASE)?;
    let pool = kernel.db.pool();
    if let Some(key) = input.idempotency_key.as_deref() {
        if let Some(id) = queries::by_key(pool, &input.owner_id, key).await? {
            return queries::one(pool, &id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND));
        }
    }
    let pay = PayClient::from_env().ok_or_else(|| Error::conflict(AGENT_PURCHASE_UNAVAILABLE))?;
    let provider = validators::provider(&input.provider)?;
    let phone = validators::phone(&input.phone)?;
    if !(MIN_CREDITS..=MAX_CREDITS).contains(&input.credits) {
        return Err(Error::bad_request(AGENT_CREDITS_INVALID).with_params(json!({ "min": MIN_CREDITS, "max": MAX_CREDITS })));
    }
    if queries::pending_count(pool, &input.owner_id).await? >= PENDING_LIMIT {
        return Err(Error::conflict(AGENT_PURCHASE_PENDING_LIMIT));
    }
    let price = credits::terms(pool, &input.owner_id).await?.cdf_per_credit;
    let amount = i64::from(input.credits) * price;
    let currency = quote::parse(input.currency.as_deref())?;
    let charge = quote::from_cdf(pool, amount, &currency).await?;
    let id = new_id("agent-buy");
    let mut tx = pool.begin().await?;
    let number = numbering::issue(&mut tx, NumberScope::CreditPurchase, actor.city).await?;
    sqlx::query(
        "INSERT INTO agent_credit_purchases (id, city_id, owner_id, user_id, credits, cdf_per_credit, amount_cdf, currency, charged_amount, rate_scaled, provider, phone, idempotency_key, record_number)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)",
    )
    .bind(&id)
    .bind(actor.city.code())
    .bind(&input.owner_id)
    .bind(actor.user_id().as_str())
    .bind(input.credits)
    .bind(price as i32)
    .bind(amount)
    .bind(&charge.currency)
    .bind(charge.amount)
    .bind(charge.rate_scaled)
    .bind(provider)
    .bind(&phone)
    .bind(input.idempotency_key.as_deref())
    .bind(number.value)
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent_credit_purchase.create",
        resource_type: "agent_credit_purchase",
        resource_id: &id,
        reason: None,
        change: json!({ "ownerId": input.owner_id, "credits": input.credits, "amountCdf": amount, "currency": charge.currency, "chargedAmount": charge.amount, "provider": provider }),
    })
    .await?;
    tx.commit().await?;
    let request = PayRequest {
        reference: id.clone(),
        amount: convert::major(&charge.currency, charge.amount),
        phone: phone.trim_start_matches('+').to_owned(),
        provider: provider.to_owned(),
        description: "Mungini credits".to_owned(),
        currency: (charge.currency != convert::CDF).then(|| charge.currency.clone()),
    };
    match pay.pay(&request).await {
        Ok(payment) => settle::settle(pool, &payment).await?,
        Err(error) => {
            tracing::warn!(purchase = %id, %error, "credit purchase payment request failed");
            settle::fail(pool, &id, "provider_error").await?;
            return Err(Error::conflict(AGENT_PURCHASE_PROVIDER_FAILED));
        }
    }
    queries::one(pool, &id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))
}

pub async fn check(kernel: &Kernel, actor: &Actor, purchase_id: &str) -> Result<AgentPurchaseView> {
    let pool = kernel.db.pool();
    let (owner_id, city) = queries::owner_of(pool, purchase_id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))?;
    if city != actor.city.code() {
        return Err(Error::not_found(AGENT_PURCHASE_NOT_FOUND));
    }
    member(actor, &owner_id, PLANS_READ)?;
    let current = queries::one(pool, purchase_id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))?;
    if current.status == PENDING {
        if let Some(pay) = PayClient::from_env() {
            match pay.status(purchase_id).await {
                Ok(payment) => settle::settle(pool, &payment).await?,
                Err(error) => tracing::warn!(purchase = %purchase_id, %error, "credit purchase status check failed"),
            }
        }
    }
    queries::one(pool, purchase_id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))
}

pub async fn cancel(kernel: &Kernel, actor: &Actor, purchase_id: &str) -> Result<AgentPurchaseView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let (owner_id, city) = queries::owner_of(pool, purchase_id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))?;
    if city != actor.city.code() {
        return Err(Error::not_found(AGENT_PURCHASE_NOT_FOUND));
    }
    member(actor, &owner_id, PLANS_PURCHASE)?;
    let changed = sqlx::query("UPDATE agent_credit_purchases SET status = 'CANCELLED', version = version + 1, updated_at = now() WHERE id = $1 AND status = 'PENDING'").bind(purchase_id).execute(pool).await?;
    if changed.rows_affected() == 0 {
        return Err(Error::conflict(AGENT_PURCHASE_STATE_INVALID));
    }
    queries::one(pool, purchase_id).await?.ok_or_else(|| Error::not_found(AGENT_PURCHASE_NOT_FOUND))
}
