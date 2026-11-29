use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::AGENT_CONSUMPTION_READ;

use crate::messages::AGENT_OWNER_NOT_FOUND;
use super::queries_consumption as queries;
use super::queries_ledger;
use super::queries_terms;
use super::types_consumption::*;
use super::validators;

pub async fn summary(kernel: &Kernel, actor: &Actor) -> Result<AgentConsumptionSummaryView> {
    actor.require_platform(AGENT_CONSUMPTION_READ)?;
    let pool = kernel.db.pool();
    let totals = queries::totals(pool, actor.city.code()).await?;
    Ok(AgentConsumptionSummaryView {
        credits_sold: totals.credits_sold,
        credits_granted: totals.credits_granted,
        credits_removed: totals.credits_removed,
        credits_consumed: totals.credits_consumed,
        cdf_charged: totals.cdf_charged,
        tokens: totals.tokens,
        tasks: totals.tasks,
        failed_tasks: totals.failed_tasks,
        days: queries::days(pool, actor.city.code(), actor.city.timezone()).await?,
    })
}

pub async fn owners(kernel: &Kernel, actor: &Actor, query: AgentConsumptionQuery, page: PageRequest) -> Result<Page<AgentConsumptionOwnerView>> {
    actor.require_platform(AGENT_CONSUMPTION_READ)?;
    let sort = validators::sort(query.sort.as_deref())?;
    let term = query.q.as_deref().map(str::trim).filter(|text| !text.is_empty() && text.chars().count() <= 80);
    let pool = kernel.db.pool();
    let since = queries::month_start(pool, actor.city.timezone()).await?;
    let platform = crate::pricing::platform(pool).await?.cdf_per_credit;
    let (rows, total) = queries::owners(pool, actor.city.code(), platform, since, term, sort, query.descending.unwrap_or(true), page).await?;
    Ok(Page::new(rows, total, page))
}

async fn known_owner(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<()> {
    queries_terms::owner_in_city(kernel.db.pool(), owner_id, actor.city.code()).await?.ok_or_else(|| Error::not_found(AGENT_OWNER_NOT_FOUND))?;
    Ok(())
}

pub async fn ledger(kernel: &Kernel, actor: &Actor, owner_id: &str, page: PageRequest) -> Result<Page<AgentLedgerRowView>> {
    actor.require_platform(AGENT_CONSUMPTION_READ)?;
    known_owner(kernel, actor, owner_id).await?;
    let (rows, total) = queries_ledger::ledger(kernel.db.pool(), actor.city.code(), owner_id, page).await?;
    Ok(Page::new(rows, total, page))
}

pub async fn tasks(kernel: &Kernel, actor: &Actor, owner_id: &str, page: PageRequest) -> Result<Page<AgentConsumptionTaskView>> {
    actor.require_platform(AGENT_CONSUMPTION_READ)?;
    known_owner(kernel, actor, owner_id).await?;
    let (rows, total) = queries_ledger::tasks(kernel.db.pool(), actor.city.code(), owner_id, page).await?;
    Ok(Page::new(rows, total, page))
}
