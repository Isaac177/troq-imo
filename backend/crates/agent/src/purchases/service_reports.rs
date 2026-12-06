use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PLANS_APPROVE;

use super::range::DayRange;
use super::reports;
use super::reports_types::{AgentMovementQuery, AgentMovementView, AgentPaymentsSummary, AgentPaymentsSummaryQuery};
use crate::messages::AGENT_RANGE_INVALID;

const KINDS: [&str; 3] = ["TOPUP", "GRANT", "REMOVE"];

pub async fn summary(kernel: &Kernel, actor: &Actor, query: AgentPaymentsSummaryQuery) -> Result<AgentPaymentsSummary> {
    actor.require_platform(PLANS_APPROVE)?;
    let range = DayRange::parse(query.from.as_deref(), query.to.as_deref(), actor.city.timezone())?;
    let currency = domain::currency_rates::quote::parse(query.currency.as_deref())?;
    reports::summary(kernel.db.pool(), actor.city.code(), &currency, &range).await
}

pub async fn movements(kernel: &Kernel, actor: &Actor, query: AgentMovementQuery, page: PageRequest) -> Result<Page<AgentMovementView>> {
    actor.require_platform(PLANS_APPROVE)?;
    let range = DayRange::parse(query.from.as_deref(), query.to.as_deref(), actor.city.timezone())?;
    let kind = match query.kind.as_deref().map(str::trim).filter(|value| !value.is_empty()) {
        None => None,
        Some(value) => Some(KINDS.iter().copied().find(|candidate| *candidate == value).ok_or_else(|| Error::bad_request(AGENT_RANGE_INVALID))?),
    };
    let search = query.q.as_deref().map(str::trim).filter(|value| !value.is_empty() && value.chars().count() <= 80);
    let (rows, total) = reports::movements(kernel.db.pool(), actor.city.code(), kind, search, &range, page).await?;
    Ok(Page::new(rows, total, page))
}
