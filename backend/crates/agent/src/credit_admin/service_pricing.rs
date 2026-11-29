use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PLANS_MANAGE;
use serde_json::json;

use crate::messages::AGENT_OWNER_NOT_FOUND;
use crate::pricing::{self, CDF_KEY, TOKENS_KEY};
use super::queries_terms as queries;
use super::types::*;
use super::validators;

pub async fn view(kernel: &Kernel, actor: &Actor) -> Result<AgentPricingView> {
    actor.require_platform(PLANS_MANAGE)?;
    let pool = kernel.db.pool();
    let found = pricing::platform(pool).await?;
    let source = |from_setting: bool| (if from_setting { SOURCE_SETTING } else { SOURCE_ENV }).to_string();
    Ok(AgentPricingView {
        cdf_per_credit: found.cdf_per_credit,
        tokens_per_credit: found.tokens_per_credit,
        cdf_source: source(found.cdf_from_setting),
        tokens_source: source(found.tokens_from_setting),
        updated_at: queries::latest_setting_change(pool).await?,
    })
}

pub async fn set(kernel: &Kernel, actor: &Actor, input: AgentPricingInput) -> Result<AgentPricingView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    validators::pricing(input.cdf_per_credit, input.tokens_per_credit)?;
    let before = pricing::platform(kernel.db.pool()).await?;
    let reason = validators::note(input.reason.as_deref());
    let mut tx = kernel.db.pool().begin().await?;
    queries::save_setting(&mut tx, CDF_KEY, input.cdf_per_credit, actor.user_id().as_str()).await?;
    queries::save_setting(&mut tx, TOKENS_KEY, input.tokens_per_credit, actor.user_id().as_str()).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent_pricing.update",
        resource_type: "agent_pricing",
        resource_id: "platform",
        reason: reason.as_deref(),
        change: json!({
            "cdfPerCredit": { "from": before.cdf_per_credit, "to": input.cdf_per_credit },
            "tokensPerCredit": { "from": before.tokens_per_credit, "to": input.tokens_per_credit },
        }),
    })
    .await?;
    tx.commit().await?;
    view(kernel, actor).await
}

pub async fn list_terms(kernel: &Kernel, actor: &Actor, query: AgentTermsQuery, page: PageRequest) -> Result<Page<AgentOwnerTermsView>> {
    actor.require_platform(PLANS_MANAGE)?;
    let term = query.q.as_deref().map(str::trim).filter(|text| !text.is_empty() && text.chars().count() <= 80);
    let (rows, total) = queries::list_terms(kernel.db.pool(), actor.city.code(), term, page).await?;
    Ok(Page::new(rows, total, page))
}

pub async fn set_terms(kernel: &Kernel, actor: &Actor, owner_id: &str, input: AgentOwnerTermsInput) -> Result<AgentOwnerTermsResult> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let price = validators::owner_price(input.cdf_per_credit)?;
    let reason = validators::note(input.reason.as_deref());
    let pool = kernel.db.pool();
    queries::owner_in_city(pool, owner_id, actor.city.code()).await?.ok_or_else(|| Error::not_found(AGENT_OWNER_NOT_FOUND))?;
    let mut tx = pool.begin().await?;
    let (before_price, before_enabled) = queries::owner_terms(&mut tx, owner_id).await?;
    queries::save_owner_terms(&mut tx, owner_id, price, input.assistant_enabled, actor.user_id().as_str()).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent_owner_terms.update",
        resource_type: "agent_owner_terms",
        resource_id: owner_id,
        reason: reason.as_deref(),
        change: json!({
            "cdfPerCredit": { "from": before_price, "to": price },
            "assistantEnabled": { "from": before_enabled, "to": input.assistant_enabled },
        }),
    })
    .await?;
    tx.commit().await?;
    let platform = pricing::platform(pool).await?;
    Ok(AgentOwnerTermsResult {
        owner_id: owner_id.to_string(),
        own_price_cdf: price,
        effective_cdf_per_credit: price.map_or(platform.cdf_per_credit, i64::from),
        assistant_enabled: input.assistant_enabled,
    })
}
