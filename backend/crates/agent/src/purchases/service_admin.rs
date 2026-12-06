use kernel::auth::Actor;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{PLANS_APPROVE, PLANS_MANAGE};

use super::queries;
use super::range::DayRange;
use super::types::*;
use super::validators;

pub async fn list(kernel: &Kernel, actor: &Actor, query: AgentPurchaseAdminQuery, page: PageRequest) -> Result<Page<AgentPurchaseView>> {
    actor.require_platform(PLANS_APPROVE)?;
    let status = validators::status(query.status.as_deref())?;
    let range = DayRange::parse(query.from.as_deref(), query.to.as_deref(), actor.city.timezone())?;
    let search = query.q.as_deref().map(str::trim).filter(|value| !value.is_empty() && value.chars().count() <= 80);
    let (rows, total) = queries::list(kernel.db.pool(), actor.city.code(), None, status, search, &range, page).await?;
    Ok(Page::new(rows, total, page))
}

pub async fn packs(kernel: &Kernel, actor: &Actor) -> Result<Vec<AgentAdminPackView>> {
    actor.require_platform(PLANS_MANAGE)?;
    queries::all_packs(kernel.db.pool()).await
}
