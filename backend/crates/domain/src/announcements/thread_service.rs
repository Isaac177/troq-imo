use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, OFFERS_WRITE};
use serde_json::json;

use super::events;
use super::messages::{
    OFFER_NOT_LIVE, OFFER_OWN_CONTACT, OFFER_REPORT_EXISTS, OFFER_PHONE_HIDDEN, OFFER_THREAD_NOT_FOUND, OFFER_WHATSAPP_MISSING,
};
use super::owner_view::{
    OfferContactCountView, OfferMessageView, OfferThreadView, OfferWhatsappView,
};
use super::query_report;
use super::query_thread;
use super::service_scope::owned_offer;
use super::types::{CreateOfferReportInput, OPEN, SendOfferMessageInput};
use super::validators;

pub async fn owner_threads(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    page: PageRequest,
) -> Result<Page<OfferThreadView>> {
    owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let (rows, total) = query_thread::threads_for_offer(kernel.db.pool(), offer_id, page).await?;
    Ok(Page::new(rows.into_iter().map(OfferThreadView::from).collect(), total, page))
}

pub async fn owner_thread_messages(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    thread_id: &str,
    page: PageRequest,
) -> Result<(OfferThreadView, Page<OfferMessageView>)> {
    owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let mut thread = query_thread::find_thread(kernel.db.pool(), offer_id, thread_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_THREAD_NOT_FOUND))?;
    query_thread::mark_read(kernel.db.pool(), thread_id, "BUYER").await?;
    thread.unread_count = 0;
    let (rows, total) = query_thread::messages(kernel.db.pool(), thread_id, page).await?;
    Ok((thread.into(), Page::new(rows, total, page)))
}

pub async fn owner_send(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    thread_id: &str,
    input: SendOfferMessageInput,
) -> Result<OfferMessageView> {
    actor.ensure_writable()?;
    let body = validators::message_body(&input.body)?;
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_WRITE).await?;
    let thread = query_thread::find_thread(kernel.db.pool(), offer_id, thread_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_THREAD_NOT_FOUND))?;
    let mut tx = kernel.db.pool().begin().await?;
    let message = query_thread::insert_message(&mut tx, thread_id, "OWNER", actor.user_id().as_str(), &body).await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    let data = events::message_data(
        &message.id, offer_id, thread_id, owner_id, owner_user, &thread.buyer_user_id, "OWNER", &body,
        &offer.title_en, &offer.title_fr,
    );
    outbox::enqueue(&mut tx, actor.city, "offer_thread", thread_id, "offer.message_sent", data).await?;
    tx.commit().await?;
    Ok(message)
}

pub async fn contact_count(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
) -> Result<OfferContactCountView> {
    owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let count = query_thread::reveal_count(kernel.db.pool(), offer_id).await?;
    Ok(OfferContactCountView { offer_id: offer_id.to_string(), contact_count: count })
}

fn guest_error(offer: &query_thread::GuestOfferRow, actor: &Actor) -> Option<Error> {
    if actor.access.is_member_of(&offer.owner_id) {
        Some(Error::forbidden(OFFER_OWN_CONTACT))
    } else if offer.status != super::types::LIVE {
        Some(Error::conflict(OFFER_NOT_LIVE).with_params(json!({ "status": offer.status })))
    } else if !query_thread::is_public_offer(offer) {
        Some(Error::not_found(super::messages::OFFER_NOT_FOUND))
    } else {
        None
    }
}

async fn live_offer(kernel: &Kernel, actor: &Actor, offer_id: &str) -> Result<query_thread::GuestOfferRow> {
    let offer = query_thread::guest_offer(kernel.db.pool(), actor.city, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(super::messages::OFFER_NOT_FOUND))?;
    match guest_error(&offer, actor) {
        Some(error) => Err(error),
        None => Ok(offer),
    }
}

pub async fn guest_start(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
) -> Result<OfferThreadView> {
    actor.ensure_writable()?;
    let offer = live_offer(kernel, actor, offer_id).await?;
    let thread_id = kernel::ids::new_id("othread");
    let mut tx = kernel.db.pool().begin().await?;
    query_thread::insert_thread(&mut tx, query_thread::NewThread {
        id: &thread_id,
        city: actor.city,
        offer_id,
        owner_id: &offer.owner_id,
        buyer_user_id: actor.user_id().as_str(),
    })
    .await?;
    tx.commit().await?;
    let thread = query_thread::thread_for_buyer(kernel.db.pool(), offer_id, actor.user_id().as_str())
        .await?
        .ok_or_else(|| Error::not_found(OFFER_THREAD_NOT_FOUND))?;
    Ok(thread.into())
}

pub async fn guest_thread(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
    page: PageRequest,
) -> Result<(OfferThreadView, Page<OfferMessageView>)> {
    let mut thread = query_thread::thread_for_buyer(kernel.db.pool(), offer_id, actor.user_id().as_str())
        .await?
        .ok_or_else(|| Error::not_found(OFFER_THREAD_NOT_FOUND))?;
    query_thread::mark_read(kernel.db.pool(), &thread.id, "OWNER").await?;
    thread.unread_count = 0;
    let (rows, total) = query_thread::messages(kernel.db.pool(), &thread.id, page).await?;
    Ok((thread.into(), Page::new(rows, total, page)))
}

pub async fn guest_send(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
    input: SendOfferMessageInput,
) -> Result<OfferMessageView> {
    actor.ensure_writable()?;
    let body = validators::message_body(&input.body)?;
    let offer = query_thread::guest_offer(kernel.db.pool(), actor.city, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(super::messages::OFFER_NOT_FOUND))?;
    if actor.access.is_member_of(&offer.owner_id) {
        return Err(Error::forbidden(OFFER_OWN_CONTACT));
    }
    let thread = query_thread::thread_for_buyer(kernel.db.pool(), offer_id, actor.user_id().as_str())
        .await?
        .ok_or_else(|| Error::not_found(OFFER_THREAD_NOT_FOUND))?;
    let mut tx = kernel.db.pool().begin().await?;
    let message = query_thread::insert_message(&mut tx, &thread.id, "BUYER", actor.user_id().as_str(), &body).await?;
    let owner_user = events::owner_user(&mut tx, &offer.owner_id).await?;
    let data = events::message_data(
        &message.id, offer_id, &thread.id, &offer.owner_id, owner_user, actor.user_id().as_str(), "BUYER", &body,
        &offer.title_en, &offer.title_fr,
    );
    outbox::enqueue(&mut tx, actor.city, "offer_thread", &thread.id, "offer.message_sent", data).await?;
    tx.commit().await?;
    Ok(message)
}

pub async fn reveal(kernel: &Kernel, actor: &Actor, offer_id: &str) -> Result<OfferWhatsappView> {
    actor.ensure_writable()?;
    let offer = live_offer(kernel, actor, offer_id).await?;
    if query_thread::phone_hidden(kernel.db.pool(), offer_id).await? {
        return Err(Error::forbidden(OFFER_PHONE_HIDDEN));
    }
    let whatsapp = query_thread::owner_whatsapp(kernel.db.pool(), &offer.owner_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_WHATSAPP_MISSING))?;
    let mut tx = kernel.db.pool().begin().await?;
    query_thread::insert_reveal(&mut tx, actor.city, offer_id, actor.user_id().as_str()).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.contact_revealed",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({ "ownerId": offer.owner_id }),
    })
    .await?;
    tx.commit().await?;
    Ok(OfferWhatsappView { whatsapp_number: whatsapp })
}

pub async fn create_report(
    kernel: &Kernel,
    actor: &Actor,
    offer_id: &str,
    input: CreateOfferReportInput,
) -> Result<super::admin_view::OfferReportCreated> {
    actor.ensure_writable()?;
    let validated = crate::moderation::validated_report_reason(kernel.db.pool(), offer_id, &input.reason_code).await?;
    let reason = validated.as_str();
    let note = validators::report_note(&input.note)?;
    let offer = query_thread::guest_offer(kernel.db.pool(), actor.city, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(super::messages::OFFER_NOT_FOUND))?;
    if offer.status != super::types::LIVE {
        return Err(Error::conflict(OFFER_NOT_LIVE).with_params(json!({ "status": offer.status })));
    }
    let report_id = kernel::ids::new_id("oreport");
    let mut tx = kernel.db.pool().begin().await?;
    let inserted = query_report::insert(&mut tx, query_report::NewReport {
        id: &report_id,
        city: actor.city,
        offer_id,
        reporter_user_id: actor.user_id().as_str(),
        reason_code: reason,
        note: &note,
    })
    .await;
    if let Err(error) = inserted {
        if super::sql::unique_violation(&error, super::sql::REPORT_OPEN_INDEX) {
            return Err(Error::conflict(OFFER_REPORT_EXISTS));
        }
        return Err(error.into());
    }
    let owner_user = events::owner_user(&mut tx, &offer.owner_id).await?;
    let data = events::report_data(offer_id, &report_id, &offer.owner_id, owner_user, reason, &offer.title_en, &offer.title_fr);
    outbox::enqueue(&mut tx, actor.city, "offer_report", &report_id, "offer.report_created", data).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.report_created",
        resource_type: "offer_report",
        resource_id: &report_id,
        reason: Some(reason),
        change: json!({ "offerId": offer_id }),
    })
    .await?;
    tx.commit().await?;
    Ok(super::admin_view::OfferReportCreated { id: report_id, status: OPEN.to_string() })
}
