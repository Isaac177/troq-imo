use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, OFFERS_WRITE};
use sqlx::PgPool;

use super::messages::RESUME_NOT_FOUND;
use super::queries_read as read;
use super::types::{ResumeAccess, ResumeViewItem, SharingInput, SharingView};

pub fn decide(kind: &str, status: &str, shared_contact: bool, shared_cv: bool, applied: bool) -> ResumeAccess {
    let verified_business = kind == "BUSINESS" && status == "ACTIVE";
    if !verified_business {
        return ResumeAccess { contact: false, cv: false };
    }
    ResumeAccess { contact: shared_contact || applied, cv: shared_cv || applied }
}

pub async fn can_view_resume(pool: &PgPool, actor_owner_id: Option<&str>, resume_listing_id: &str) -> Result<ResumeAccess> {
    let Some(viewer) = actor_owner_id else {
        return Ok(ResumeAccess { contact: false, cv: false });
    };
    let row: Option<(String, String, bool, bool, bool, bool)> = sqlx::query_as(
        r#"SELECT o.kind, o.status,
                  COALESCE(s.share_contact, false), COALESCE(s.share_cv, false),
                  EXISTS (SELECT 1 FROM job_applications a JOIN listings v ON v.id = a.listing_id
                          WHERE a.resume_listing_id = r.id AND v.owner_id = o.id AND a.status <> 'WITHDRAWN'),
                  (r.owner_id = o.id)
           FROM listings r JOIN owners o ON o.id = $1 LEFT JOIN resume_sharing s ON s.listing_id = r.id
           WHERE r.id = $2 AND r.listing_type = 'RESUME'"#,
    )
    .bind(viewer)
    .bind(resume_listing_id)
    .fetch_optional(pool)
    .await?;
    Ok(match row {
        Some((_, _, _, _, _, true)) => ResumeAccess { contact: true, cv: true },
        Some((kind, status, contact, cv, applied, false)) => decide(&kind, &status, contact, cv, applied),
        None => ResumeAccess { contact: false, cv: false },
    })
}

pub async fn viewer_access(kernel: &Kernel, actor: &Actor, resume_listing_id: &str) -> Result<ResumeAccess> {
    let ids: Vec<String> = actor.access.owner_ids.iter().map(|id| id.as_str().to_string()).collect();
    let viewer: Option<String> = sqlx::query_scalar(
        "SELECT id FROM owners WHERE id = ANY($1) AND kind = 'BUSINESS' AND status = 'ACTIVE' ORDER BY id LIMIT 1",
    )
    .bind(ids)
    .fetch_optional(kernel.db.pool())
    .await?;
    let owner_row: Option<String> = sqlx::query_scalar("SELECT owner_id FROM listings WHERE id = $1")
        .bind(resume_listing_id)
        .fetch_optional(kernel.db.pool())
        .await?;
    if let Some(owner) = owner_row.as_deref().filter(|owner| actor.access.is_member_of(owner)) {
        let access = can_view_resume(kernel.db.pool(), Some(owner), resume_listing_id).await?;
        return Ok(access);
    }
    let Some(viewer) = viewer else {
        return Ok(ResumeAccess { contact: false, cv: false });
    };
    record_resume_view(kernel, actor, &viewer, resume_listing_id).await?;
    can_view_resume(kernel.db.pool(), Some(&viewer), resume_listing_id).await
}

pub async fn record_resume_view(kernel: &Kernel, actor: &Actor, owner_id: &str, resume_listing_id: &str) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Ok(());
    }
    let own: bool = sqlx::query_scalar("SELECT owner_id = $2 FROM listings WHERE id = $1")
        .bind(resume_listing_id)
        .bind(owner_id)
        .fetch_optional(kernel.db.pool())
        .await?
        .unwrap_or(true);
    if own {
        return Ok(());
    }
    read::record_view(kernel.db.pool(), &new_id("rview"), actor.city.code(), resume_listing_id, owner_id, actor.user_id().as_str()).await
}

async fn own_resume(kernel: &Kernel, actor: &Actor, owner_id: &str, listing_id: &str, permission: &str) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(RESUME_NOT_FOUND));
    }
    actor.require_scoped(permission, Some(owner_id), None)?;
    let found: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM listings WHERE id = $1 AND owner_id = $2 AND city_id = $3 AND listing_type = 'RESUME')",
    )
    .bind(listing_id)
    .bind(owner_id)
    .bind(actor.city.code())
    .fetch_one(kernel.db.pool())
    .await?;
    if found { Ok(()) } else { Err(Error::not_found(RESUME_NOT_FOUND)) }
}

pub async fn get_sharing(kernel: &Kernel, actor: &Actor, owner_id: &str, listing_id: &str) -> Result<SharingView> {
    own_resume(kernel, actor, owner_id, listing_id, OFFERS_READ).await?;
    read::sharing(kernel.db.pool(), listing_id).await
}

pub async fn put_sharing(kernel: &Kernel, actor: &Actor, owner_id: &str, listing_id: &str, input: SharingInput) -> Result<SharingView> {
    actor.ensure_writable()?;
    own_resume(kernel, actor, owner_id, listing_id, OFFERS_WRITE).await?;
    read::set_sharing(kernel.db.pool(), listing_id, actor.user_id().as_str(), input.share_contact, input.share_cv).await?;
    read::sharing(kernel.db.pool(), listing_id).await
}

pub async fn views(kernel: &Kernel, actor: &Actor, owner_id: &str, listing_id: &str, page: PageRequest) -> Result<Page<ResumeViewItem>> {
    own_resume(kernel, actor, owner_id, listing_id, OFFERS_READ).await?;
    let (items, total) = read::views(kernel.db.pool(), listing_id, page).await?;
    Ok(Page::new(items, total, page))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_active_business_owners_can_see_contact_and_cv() {
        assert_eq!(decide("INDIVIDUAL", "ACTIVE", true, true, true), ResumeAccess { contact: false, cv: false });
        assert_eq!(decide("BUSINESS", "SUSPENDED", true, true, true), ResumeAccess { contact: false, cv: false });
        assert_eq!(decide("BUSINESS", "ACTIVE", false, false, false), ResumeAccess { contact: false, cv: false });
    }

    #[test]
    fn candidate_consent_or_an_application_opens_access() {
        assert_eq!(decide("BUSINESS", "ACTIVE", true, false, false), ResumeAccess { contact: true, cv: false });
        assert_eq!(decide("BUSINESS", "ACTIVE", false, true, false), ResumeAccess { contact: false, cv: true });
        assert_eq!(decide("BUSINESS", "ACTIVE", false, false, true), ResumeAccess { contact: true, cv: true });
    }
}
