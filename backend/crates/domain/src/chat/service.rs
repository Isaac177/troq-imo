use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::{self, NumberScope};
use kernel::outbox;
use kernel::paging::Page;
use kernel::permissions::names::CHAT_INITIATE;
use serde_json::json;

use super::access::{Side, Viewer};
use crate::profile_images;
use super::messages::{
    CHAT_CLOSED, CHAT_KIND_INVALID, CHAT_NOT_FOUND, CHAT_OWN_CONTACT, CHAT_RATE_LIMITED, CHAT_STATUS_INVALID,
    CHAT_SUBJECT_NOT_FOUND, CHAT_SUBJECT_REQUIRED, CHAT_TARGET_INVALID, CHAT_TARGET_NOT_FOUND,
};
use super::images;
use super::queries::{self, ListFilters, NewConversation};
use super::types::{
    ChatImageInput, ChatMessageView, ConversationQuery, ChatConversationView, MessageQuery, ReadView, StartConversation, UnreadView,
    SEND_LIMIT_PER_MINUTE,
};
use super::validators::{self, CLOSED, DIRECT, OPEN, POST, RESERVATION, SUPPORT};
use super::support::{escape_like, paging};

async fn hydrate_conversations(kernel: &Kernel, items: &mut [ChatConversationView]) {
    for item in items.iter_mut() {
        item.user_avatar_url = profile_images::url(&kernel.storage, item.user_avatar_key.as_deref()).await;
        item.owner_logo_url = profile_images::url(&kernel.storage, item.owner_logo_key.as_deref()).await;
    }
}

async fn hydrate_messages(kernel: &Kernel, items: &mut [ChatMessageView]) {
    for item in items.iter_mut() {
        item.sender_avatar_url = profile_images::url(&kernel.storage, item.sender_avatar_key.as_deref()).await;
        item.image_url = profile_images::url(&kernel.storage, item.image_key.as_deref()).await;
    }
}

fn clean(value: &Option<String>) -> Option<String> {
    value.as_deref().map(str::trim).filter(|text| !text.is_empty()).map(str::to_string)
}

pub async fn list(kernel: &Kernel, viewer: &Viewer, query: ConversationQuery) -> Result<Page<ChatConversationView>> {
    let page = paging(query.page, query.page_size)?;
    let kind = clean(&query.kind).map(|value| validators::kind(&value).map(str::to_string)).transpose()?;
    let status = clean(&query.status).map(|value| validators::status(&value).map(str::to_string)).transpose()?;
    let search = clean(&query.search).map(|value| format!("%{}%", escape_like(&value)));
    let filters = ListFilters { kind, status, unread: query.unread == Some(true), search };
    let (mut items, total) = queries::list(kernel.db.pool(), viewer, &filters, page).await?;
    hydrate_conversations(kernel, &mut items).await;
    Ok(Page::new(items, total, page))
}

pub async fn unread(kernel: &Kernel, viewer: &Viewer) -> Result<UnreadView> {
    Ok(UnreadView { unread_conversations: queries::unread_conversations(kernel.db.pool(), viewer).await? })
}

pub async fn conversation(kernel: &Kernel, viewer: &Viewer, id: &str) -> Result<ChatConversationView> {
    let mut found = queries::get(kernel.db.pool(), viewer, id).await?.ok_or_else(|| Error::not_found(CHAT_NOT_FOUND))?;
    hydrate_conversations(kernel, std::slice::from_mut(&mut found)).await;
    Ok(found)
}

pub async fn messages(kernel: &Kernel, viewer: &Viewer, id: &str, query: MessageQuery) -> Result<(ChatConversationView, Page<ChatMessageView>)> {
    let page = paging(query.page, query.page_size)?;
    let conversation = conversation(kernel, viewer, id).await?;
    let after = clean(&query.after_id);
    let (mut items, total) = queries::messages(kernel.db.pool(), id, after.as_deref(), page).await?;
    hydrate_messages(kernel, &mut items).await;
    Ok((conversation, Page::new(items, total, page)))
}

pub async fn mark_read(kernel: &Kernel, viewer: &Viewer, id: &str) -> Result<ReadView> {
    conversation(kernel, viewer, id).await?;
    queries::mark_read(kernel.db.pool(), id, &viewer.me).await?;
    Ok(ReadView { marked: true })
}

async fn post_message(kernel: &Kernel, viewer: &Viewer, conversation: &ChatConversationView, body: &str, image_key: Option<&str>) -> Result<ChatMessageView> {
    let pool = kernel.db.pool();
    if queries::recent_sends(pool, &viewer.me).await? >= SEND_LIMIT_PER_MINUTE {
        return Err(Error::too_many_requests(CHAT_RATE_LIMITED));
    }
    let mut tx = pool.begin().await?;
    let message = queries::insert_message(&mut tx, &new_id("cmsg"), &conversation.id, &viewer.me, viewer.side, body, image_key).await?;
    if viewer.side == Side::Staff {
        queries::assign_if_free(&mut tx, &conversation.id, &viewer.me).await?;
    }
    let owner_user = match conversation.owner_id.as_deref() {
        Some(owner_id) => queries::owner_primary_user(&mut tx, owner_id).await?,
        None => None,
    };
    let data = json!({
        "conversationId": conversation.id,
        "messageId": message.id,
        "kind": conversation.kind,
        "recordNumber": conversation.record_number,
        "senderSide": viewer.side.code(),
        "senderName": message.sender_name,
        "body": if message.body.is_empty() { "Photo" } else { message.body.as_str() },
        "userId": conversation.user_id,
        "ownerId": conversation.owner_id,
        "ownerUserId": owner_user,
    });
    outbox::enqueue(&mut tx, viewer.city, "chat", &conversation.id, "chat.message_sent", data).await?;
    tx.commit().await?;
    let mut message = message;
    hydrate_messages(kernel, std::slice::from_mut(&mut message)).await;
    Ok(message)
}

pub async fn send(kernel: &Kernel, viewer: &Viewer, id: &str, body: &str, image: Option<ChatImageInput>) -> Result<ChatMessageView> {
    let body = if image.is_some() { validators::optional_body(body)? } else { validators::body(body)? };
    let conversation = conversation(kernel, viewer, id).await?;
    if conversation.status != OPEN {
        return Err(Error::conflict(CHAT_CLOSED).with_params(json!({ "status": conversation.status })));
    }
    if conversation.blocked_side.is_some() {
        return Err(Error::forbidden(super::messages::CHAT_BLOCKED));
    }
    let image_key = match image {
        Some(input) => Some(images::store(kernel, viewer, &input).await?),
        None => None,
    };
    post_message(kernel, viewer, &conversation, &body, image_key.as_deref()).await
}

struct Target {
    kind: &'static str,
    subject_type: Option<&'static str>,
    subject_id: Option<String>,
    user_id: Option<String>,
    owner_id: Option<String>,
}

async fn guest_target(kernel: &Kernel, actor: &Actor, viewer: &Viewer, input: &StartConversation, kind: &'static str) -> Result<Target> {
    let pool = kernel.db.pool();
    match kind {
        POST => {
            let offer_id = clean(&input.subject_id).ok_or_else(|| Error::bad_request(CHAT_SUBJECT_REQUIRED))?;
            let (owner_id, status) = queries::offer_owner(pool, viewer.city, &offer_id).await?.ok_or_else(|| Error::not_found(CHAT_SUBJECT_NOT_FOUND))?;
            if status != "LIVE" {
                return Err(Error::not_found(CHAT_SUBJECT_NOT_FOUND));
            }
            if actor.access.is_member_of(&owner_id) {
                return Err(Error::forbidden(CHAT_OWN_CONTACT));
            }
            Ok(Target { kind, subject_type: Some("OFFER"), subject_id: Some(offer_id), user_id: Some(viewer.me.clone()), owner_id: Some(owner_id) })
        }
        RESERVATION => {
            let reservation_id = clean(&input.subject_id).ok_or_else(|| Error::bad_request(CHAT_SUBJECT_REQUIRED))?;
            let (guest, owner_id) = queries::reservation_party(pool, viewer.city, &reservation_id).await?.ok_or_else(|| Error::not_found(CHAT_SUBJECT_NOT_FOUND))?;
            if guest.as_deref() != Some(viewer.me.as_str()) {
                return Err(Error::not_found(CHAT_SUBJECT_NOT_FOUND));
            }
            Ok(Target { kind, subject_type: Some("RESERVATION"), subject_id: Some(reservation_id), user_id: Some(viewer.me.clone()), owner_id: Some(owner_id) })
        }
        SUPPORT => Ok(Target { kind, subject_type: None, subject_id: None, user_id: Some(viewer.me.clone()), owner_id: None }),
        _ => Err(Error::bad_request(CHAT_KIND_INVALID)),
    }
}

async fn owner_target(kernel: &Kernel, viewer: &Viewer, input: &StartConversation, kind: &'static str) -> Result<Target> {
    let owner_id = viewer.owner_id.clone().ok_or_else(|| Error::not_found(CHAT_NOT_FOUND))?;
    match kind {
        RESERVATION => {
            let reservation_id = clean(&input.subject_id).ok_or_else(|| Error::bad_request(CHAT_SUBJECT_REQUIRED))?;
            let (guest, operator) = queries::reservation_party(kernel.db.pool(), viewer.city, &reservation_id).await?.ok_or_else(|| Error::not_found(CHAT_SUBJECT_NOT_FOUND))?;
            let Some(guest) = guest else {
                return Err(Error::not_found(CHAT_SUBJECT_NOT_FOUND));
            };
            if operator != owner_id {
                return Err(Error::not_found(CHAT_SUBJECT_NOT_FOUND));
            }
            Ok(Target { kind, subject_type: Some("RESERVATION"), subject_id: Some(reservation_id), user_id: Some(guest), owner_id: Some(owner_id) })
        }
        SUPPORT => Ok(Target { kind, subject_type: None, subject_id: None, user_id: None, owner_id: Some(owner_id) }),
        _ => Err(Error::bad_request(CHAT_KIND_INVALID)),
    }
}

async fn staff_target(kernel: &Kernel, actor: &Actor, viewer: &Viewer, input: &StartConversation, kind: &'static str) -> Result<Target> {
    actor.require_platform(CHAT_INITIATE)?;
    if kind != DIRECT {
        return Err(Error::bad_request(CHAT_KIND_INVALID));
    }
    let user_id = clean(&input.user_id);
    let owner_id = clean(&input.owner_id);
    if user_id.is_some() == owner_id.is_some() {
        return Err(Error::bad_request(CHAT_TARGET_INVALID));
    }
    let pool = kernel.db.pool();
    let found = match (&user_id, &owner_id) {
        (Some(user), None) => queries::user_exists(pool, user).await?,
        (None, Some(owner)) => queries::owner_exists(pool, viewer.city, owner).await?,
        _ => false,
    };
    if !found {
        return Err(Error::not_found(CHAT_TARGET_NOT_FOUND));
    }
    Ok(Target { kind, subject_type: None, subject_id: None, user_id, owner_id })
}

async fn find(pool: &sqlx::PgPool, target: &Target) -> Result<Option<String>> {
    queries::find_existing(pool, target.kind, target.subject_id.as_deref(), target.user_id.as_deref(), target.owner_id.as_deref()).await
}

async fn ensure(kernel: &Kernel, viewer: &Viewer, target: &Target) -> Result<String> {
    let pool = kernel.db.pool();
    if let Some(id) = find(pool, target).await? {
        return Ok(id);
    }
    let id = new_id("chat");
    let mut tx = pool.begin().await?;
    let issued = numbering::issue(&mut tx, NumberScope::Conversation, viewer.city).await?;
    let inserted = queries::insert_conversation(&mut tx, &NewConversation {
        id: &id,
        city: viewer.city,
        record_number: issued.value,
        kind: target.kind,
        subject_type: target.subject_type,
        subject_id: target.subject_id.as_deref(),
        user_id: target.user_id.as_deref(),
        owner_id: target.owner_id.as_deref(),
        created_by: &viewer.me,
    })
    .await?;
    if !inserted {
        drop(tx);
        return find(pool, target).await?.ok_or_else(|| Error::not_found(CHAT_NOT_FOUND));
    }
    tx.commit().await?;
    Ok(id)
}

pub async fn start(kernel: &Kernel, actor: &Actor, viewer: &Viewer, input: StartConversation) -> Result<ChatConversationView> {
    actor.ensure_writable()?;
    let kind = validators::kind(&input.kind)?;
    let first = input.body.as_deref().map(validators::body).transpose()?;
    let target = match viewer.side {
        Side::User => guest_target(kernel, actor, viewer, &input, kind).await?,
        Side::Owner => owner_target(kernel, viewer, &input, kind).await?,
        Side::Staff => staff_target(kernel, actor, viewer, &input, kind).await?,
    };
    let id = ensure(kernel, viewer, &target).await?;
    let created = conversation(kernel, viewer, &id).await?;
    match first {
        Some(body) if created.status == OPEN => {
            post_message(kernel, viewer, &created, &body, None).await?;
        }
        _ => {}
    }
    conversation(kernel, viewer, &id).await
}

pub async fn set_status(kernel: &Kernel, viewer: &Viewer, id: &str, status: &str) -> Result<ChatConversationView> {
    let status = validators::status(status)?;
    let current = conversation(kernel, viewer, id).await?;
    if status == OPEN && current.status == CLOSED && queries::open_support_for_target(kernel.db.pool(), id).await? {
        return Err(Error::conflict(CHAT_STATUS_INVALID));
    }
    queries::set_status(kernel.db.pool(), id, status).await?;
    conversation(kernel, viewer, id).await
}

pub async fn assign(kernel: &Kernel, viewer: &Viewer, id: &str, assigned: bool) -> Result<ChatConversationView> {
    conversation(kernel, viewer, id).await?;
    let staff = assigned.then_some(viewer.me.as_str());
    queries::set_assignment(kernel.db.pool(), id, staff).await?;
    conversation(kernel, viewer, id).await
}
