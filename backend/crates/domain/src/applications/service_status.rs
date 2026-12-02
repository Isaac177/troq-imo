use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::permissions::names::APPLICATIONS_WRITE;

use super::access::owned_application;
use super::chat_link;
use super::events;
use super::messages::{APPLICATION_CHAT_UNAVAILABLE, APPLICATION_NOT_FOUND};
use super::queries_apply as q;
use super::types::{ApplicationActionView, MessageInput, StatusInput, SIDE_EMPLOYER};
use super::validators;

pub async fn change(kernel: &Kernel, actor: &Actor, owner_id: &str, id: &str, input: StatusInput) -> Result<ApplicationActionView> {
    actor.ensure_writable()?;
    owned_application(kernel.db.pool(), actor, owner_id, id, APPLICATIONS_WRITE).await?;
    let note = validators::note(input.note.as_deref())?;
    apply_status(kernel, actor, id, &input.status, note.as_deref()).await
}

pub async fn mark(kernel: &Kernel, actor: &Actor, owner_id: &str, id: &str, status: &str) -> Result<ApplicationActionView> {
    owned_application(kernel.db.pool(), actor, owner_id, id, APPLICATIONS_WRITE).await?;
    apply_status(kernel, actor, id, status, None).await
}

async fn apply_status(kernel: &Kernel, actor: &Actor, id: &str, status: &str, note: Option<&str>) -> Result<ApplicationActionView> {
    let mut tx = kernel.db.pool().begin().await?;
    let found = q::lock(&mut tx, id).await?.ok_or_else(|| Error::not_found(APPLICATION_NOT_FOUND))?;
    let target = validators::employer_transition(&found.status, status)?;
    q::set_status(&mut tx, id, target, note).await?;
    let me = actor.user_id().as_str();
    q::add_event(&mut tx, &new_id("jappev"), id, Some(me), SIDE_EMPLOYER, Some(found.status.as_str()), target, note).await?;
    if events::notifies_candidate(target) {
        let data = events::status_changed(id, &found.listing_id, &found.applicant_user_id, target, &found.listing_title_en, &found.listing_title_fr);
        outbox::enqueue(&mut tx, City::from_code(&found.city_id)?, "application", id, events::STATUS_CHANGED, data).await?;
    }
    tx.commit().await?;
    Ok(ApplicationActionView { id: id.to_string(), status: target.to_string(), chat_conversation_id: found.chat_conversation_id })
}

pub async fn message(kernel: &Kernel, actor: &Actor, owner_id: &str, id: &str, input: MessageInput) -> Result<ApplicationActionView> {
    actor.ensure_writable()?;
    let found = owned_application(kernel.db.pool(), actor, owner_id, id, APPLICATIONS_WRITE).await?;
    let body = validators::message(&input.body)?;
    let conversation = found.chat_conversation_id.clone().ok_or_else(|| Error::conflict(APPLICATION_CHAT_UNAVAILABLE))?;
    chat_link::employer_send(kernel, actor, owner_id, &conversation, &body).await?;
    Ok(ApplicationActionView { id: id.to_string(), status: found.status, chat_conversation_id: Some(conversation) })
}
