use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{APPLICATIONS_READ, APPLICATIONS_WRITE};

use super::access::{owned_application, owner_access};
use super::cv;
use super::messages::APPLICATION_NOT_FOUND;
use super::queries_read::{self as read, OwnerFilters};
use super::service_status;
use super::types::{CvLink, OwnerApplicationDetail, OwnerApplicationList, OwnerApplicationQuery, SUBMITTED, VIEWED};
use super::validators;

pub async fn list(kernel: &Kernel, actor: &Actor, owner_id: &str, query: OwnerApplicationQuery, page: PageRequest) -> Result<OwnerApplicationList> {
    let status = validators::optional_status(query.status.as_deref())?;
    owner_access(kernel.db.pool(), actor, owner_id, APPLICATIONS_READ).await?;
    let search = validators::like_pattern(query.q.as_deref());
    let listing = query.listing_id.as_deref().map(str::trim).filter(|value| !value.is_empty());
    let filters = OwnerFilters { owner_id, city: actor.city.code(), listing_id: listing, status, search: search.as_deref() };
    let (items, total) = read::owner_list(kernel.db.pool(), &filters, page).await?;
    let totals = read::owner_totals(kernel.db.pool(), &filters).await?;
    Ok(OwnerApplicationList { applications: Page::new(items, total, page), totals })
}

pub async fn detail(kernel: &Kernel, actor: &Actor, owner_id: &str, id: &str) -> Result<OwnerApplicationDetail> {
    let pool = kernel.db.pool();
    let found = owned_application(pool, actor, owner_id, id, APPLICATIONS_READ).await?;
    if found.status == SUBMITTED && actor.ensure_writable().is_ok() && actor.require_scoped(APPLICATIONS_WRITE, Some(owner_id), None).is_ok() {
        service_status::mark(kernel, actor, owner_id, id, VIEWED).await?;
    }
    let application = read::detail(pool, id).await?.ok_or_else(|| Error::not_found(APPLICATION_NOT_FOUND))?;
    let resume = match application.resume_listing_id.as_deref() {
        Some(resume_id) => read::resume_summary(pool, resume_id).await?,
        None => None,
    };
    let events = read::events(pool, id).await?;
    Ok(OwnerApplicationDetail { application, resume, events })
}

pub async fn cv_link(kernel: &Kernel, actor: &Actor, owner_id: &str, id: &str) -> Result<CvLink> {
    let found = owned_application(kernel.db.pool(), actor, owner_id, id, APPLICATIONS_READ).await?;
    cv::link(kernel, found.cv_storage_key.as_deref(), found.cv_file_name.as_deref()).await
}
