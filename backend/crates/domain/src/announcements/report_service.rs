use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{REPORTS_DECIDE, REPORTS_READ};
use serde_json::json;

use super::admin_view::{AdminReportItem, OfferReportDecision};
use super::category_scope::{ensure_moderator, ModerationScope};
use super::messages::{OFFER_REPORT_NOT_FOUND, OFFER_REPORT_STATUS_INVALID};
use super::query_report;
use super::types::{AdminReportQuery, DecideReportInput, DISMISSED, OPEN, REVIEWED};
use super::validators;

pub async fn list(
    kernel: &Kernel,
    actor: &Actor,
    query: AdminReportQuery,
    page: PageRequest,
) -> Result<Page<AdminReportItem>> {
    let scope = ModerationScope::of(actor, REPORTS_READ);
    if scope.is_empty() {
        return Err(Error::permission_missing(REPORTS_READ));
    }
    validators::optional_report_status(query.status.as_deref()).map(|_| ())?;
    if let Some(code) = query.reason_code.as_deref() {
        crate::moderation::ensure_report_reason_exists(kernel.db.pool(), code).await?;
    }
    let (rows, total) = query_report::list(kernel.db.pool(), actor.city, &query, page, &scope).await?;
    let mut ids: Vec<String> = rows.iter().map(|row| row.offer_id.clone()).collect();
    ids.sort();
    ids.dedup();
    let covers = super::media_service::cover_urls(kernel, actor.city, &ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let mut item = AdminReportItem::from(row);
            item.offer_cover_url = covers.get(&item.offer_id).cloned();
            item
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn decide(
    kernel: &Kernel,
    actor: &Actor,
    report_id: &str,
    input: DecideReportInput,
) -> Result<OfferReportDecision> {
    actor.ensure_writable()?;
    let status = validators::report_status(&input.status)?;
    if !matches!(status, REVIEWED | DISMISSED) {
        return Err(Error::bad_request(OFFER_REPORT_STATUS_INVALID)
            .with_params(json!({ "allowed": [REVIEWED, DISMISSED] })));
    }
    let note = validators::report_note(input.note.as_deref().unwrap_or_default())?;
    let pool = kernel.db.pool();
    let (current, category_id) = query_report::status_and_category(pool, actor.city, report_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_REPORT_NOT_FOUND))?;
    let mut conn = pool.acquire().await?;
    ensure_moderator(&mut conn, actor, REPORTS_DECIDE, category_id.as_deref()).await?;
    drop(conn);
    if current != OPEN {
        return Err(Error::conflict(OFFER_REPORT_STATUS_INVALID)
            .with_params(json!({ "status": current, "allowed": [OPEN] })));
    }
    let mut tx = pool.begin().await?;
    if !query_report::resolve(&mut tx, report_id, status, &note, actor.user_id().as_str()).await? {
        return Err(Error::conflict(OFFER_REPORT_STATUS_INVALID)
            .with_params(json!({ "status": current, "allowed": [OPEN] })));
    }
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer_report.decide",
            resource_type: "offer_report",
            resource_id: report_id,
            reason: (!note.is_empty()).then_some(note.as_str()),
            change: json!({ "from": OPEN, "to": status }),
        },
    )
    .await?;
    tx.commit().await?;
    Ok(OfferReportDecision {
        id: report_id.to_string(),
        status: status.to_string(),
    })
}
