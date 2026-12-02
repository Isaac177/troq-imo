use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::APPLICATIONS_READ;

use super::messages::APPLICATION_NOT_FOUND;
use super::queries_read::{self as read, AdminFilters};
use super::types::{
    AdminApplicationItem, AdminApplicationQuery, GuestApplicationDetail, GuestApplicationItem, GuestApplicationQuery,
};
use super::validators;

pub async fn list(kernel: &Kernel, actor: &Actor, query: GuestApplicationQuery, page: PageRequest) -> Result<Page<GuestApplicationItem>> {
    let status = validators::optional_status(query.status.as_deref())?;
    let (items, total) = read::guest_list(kernel.db.pool(), actor.user_id().as_str(), actor.city.code(), status, page).await?;
    Ok(Page::new(items, total, page))
}

pub async fn detail(kernel: &Kernel, actor: &Actor, id: &str) -> Result<GuestApplicationDetail> {
    let pool = kernel.db.pool();
    let application = read::detail(pool, id).await?.filter(|row| row.applicant_user_id == actor.user_id().as_str());
    let application = application.ok_or_else(|| Error::not_found(APPLICATION_NOT_FOUND))?;
    let events = read::events(pool, id).await?;
    Ok(GuestApplicationDetail { application, events })
}

pub async fn admin_list(kernel: &Kernel, actor: &Actor, query: AdminApplicationQuery, page: PageRequest) -> Result<Page<AdminApplicationItem>> {
    actor.require_platform(APPLICATIONS_READ)?;
    let status = validators::optional_status(query.status.as_deref())?;
    let search = validators::like_pattern(query.q.as_deref());
    let filters = AdminFilters {
        city: actor.city.code(),
        owner_id: query.owner_id.as_deref().map(str::trim).filter(|value| !value.is_empty()),
        listing_id: query.listing_id.as_deref().map(str::trim).filter(|value| !value.is_empty()),
        status,
        search: search.as_deref(),
    };
    let (items, total) = read::admin_list(kernel.db.pool(), &filters, page).await?;
    Ok(Page::new(items, total, page))
}
