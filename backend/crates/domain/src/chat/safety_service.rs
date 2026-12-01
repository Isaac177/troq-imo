use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::Page;
use kernel::permissions::names::CHAT_SUPPORT;

use super::access::{Side, Viewer};
use super::messages::{
    CHAT_BLOCK_NOT_ALLOWED, CHAT_NOT_FOUND, CHAT_REPORT_EXISTS, CHAT_REPORT_NOT_FOUND, CHAT_REPORT_REASON_INVALID,
};
use super::safety_queries::{self, NewReport};
use super::safety_types::{BlockView, ChatReportDetail, ChatReportView, ReportInput, ReportQuery, NOTE_LIMIT, REASONS};
use super::service::conversation;
use super::support::paging;
use super::validators::{POST, RESERVATION};
use crate::profile_images;

pub async fn block(kernel: &Kernel, viewer: &Viewer, id: &str) -> Result<BlockView> {
    let current = conversation(kernel, viewer, id).await?;
    if viewer.side == Side::Staff || !(current.kind == POST || current.kind == RESERVATION) {
        return Err(Error::bad_request(CHAT_BLOCK_NOT_ALLOWED));
    }
    safety_queries::set_block(kernel.db.pool(), id, Some(viewer.side.code())).await?;
    Ok(BlockView { blocked: true })
}

pub async fn unblock(kernel: &Kernel, viewer: &Viewer, id: &str) -> Result<BlockView> {
    let current = conversation(kernel, viewer, id).await?;
    if current.blocked_side.as_deref() != Some(viewer.side.code()) {
        return Err(Error::bad_request(CHAT_BLOCK_NOT_ALLOWED));
    }
    safety_queries::set_block(kernel.db.pool(), id, None).await?;
    Ok(BlockView { blocked: false })
}

pub async fn report(kernel: &Kernel, viewer: &Viewer, id: &str, input: ReportInput) -> Result<ChatReportView> {
    conversation(kernel, viewer, id).await?;
    let reason = input.reason_code.trim().to_ascii_uppercase();
    if !REASONS.contains(&reason.as_str()) {
        return Err(Error::bad_request(CHAT_REPORT_REASON_INVALID));
    }
    let note = input.note.as_deref().map(str::trim).filter(|text| !text.is_empty()).map(str::to_string);
    if note.as_ref().is_some_and(|text| text.chars().count() > NOTE_LIMIT) {
        return Err(Error::bad_request(CHAT_REPORT_REASON_INVALID));
    }
    let pool = kernel.db.pool();
    let message_id = input.message_id.as_deref().map(str::trim).filter(|text| !text.is_empty());
    let reported = match message_id {
        Some(message) => match safety_queries::message_sender(pool, id, message).await? {
            Some((user, side)) if side != viewer.side.code() => Some(user),
            Some(_) => None,
            None => return Err(Error::not_found(CHAT_NOT_FOUND)),
        },
        None => None,
    };
    let report_id = new_id("creport");
    let inserted = safety_queries::insert_report(pool, &NewReport {
        id: &report_id,
        city: viewer.city,
        conversation_id: id,
        message_id,
        reporter: &viewer.me,
        reported: reported.as_deref(),
        reason: &reason,
        note: note.as_deref(),
    })
    .await?;
    if !inserted {
        return Err(Error::conflict(CHAT_REPORT_EXISTS));
    }
    safety_queries::get_report(pool, viewer.city, &report_id).await?.ok_or_else(|| Error::not_found(CHAT_REPORT_NOT_FOUND))
}

pub async fn list_reports(kernel: &Kernel, actor: &Actor, query: ReportQuery) -> Result<Page<ChatReportView>> {
    actor.require_platform(CHAT_SUPPORT)?;
    let page = paging(query.page, query.page_size)?;
    let status = query.status.as_deref().map(str::trim).filter(|text| !text.is_empty()).map(str::to_ascii_uppercase);
    let (items, total) = safety_queries::list_reports(kernel.db.pool(), actor.city, status.as_deref(), page).await?;
    Ok(Page::new(items, total, page))
}

pub async fn report_detail(kernel: &Kernel, actor: &Actor, id: &str) -> Result<ChatReportDetail> {
    actor.require_platform(CHAT_SUPPORT)?;
    let pool = kernel.db.pool();
    let report = safety_queries::get_report(pool, actor.city, id).await?.ok_or_else(|| Error::not_found(CHAT_REPORT_NOT_FOUND))?;
    let mut messages = safety_queries::recent_messages(pool, &report.conversation_id, 40).await?;
    for message in messages.iter_mut() {
        message.sender_avatar_url = profile_images::url(&kernel.storage, message.sender_avatar_key.as_deref()).await;
        message.image_url = profile_images::url(&kernel.storage, message.image_key.as_deref()).await;
    }
    Ok(ChatReportDetail { report, messages })
}

pub async fn resolve_report(kernel: &Kernel, actor: &Actor, id: &str, status: &str) -> Result<ChatReportView> {
    actor.require_platform(CHAT_SUPPORT)?;
    let status = match status.trim().to_ascii_uppercase().as_str() {
        "DISMISSED" => "DISMISSED",
        "ACTIONED" => "ACTIONED",
        _ => return Err(Error::bad_request(super::messages::CHAT_STATUS_INVALID)),
    };
    let pool = kernel.db.pool();
    safety_queries::get_report(pool, actor.city, id).await?.ok_or_else(|| Error::not_found(CHAT_REPORT_NOT_FOUND))?;
    safety_queries::resolve_report(pool, id, status, actor.user_id().as_str()).await?;
    safety_queries::get_report(pool, actor.city, id).await?.ok_or_else(|| Error::not_found(CHAT_REPORT_NOT_FOUND))
}
