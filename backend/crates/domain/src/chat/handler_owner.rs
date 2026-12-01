use axum::extract::{Json, Path, State};
use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::Query;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::access;
use super::service;
use super::support::{body, query};
use super::types::{
    ChatMessageView, ConversationMessages, ConversationQuery, ChatConversationView, MessageQuery, ReadView, ScopeQuery, SendMessage,
    StartConversation, UnreadView,
};

#[utoipa::path(
    get, path = "/api/owner/chat/conversations", operation_id = "owner_chat_list", tag = "chat",
    params(ConversationQuery),
    responses((status = 200, body = Envelope<Page<ChatConversationView>>), (status = 401, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Query<ConversationQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<ChatConversationView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = query(input)?;
    let viewer = access::owner(&actor, query.owner_id.as_deref())?;
    Ok(Json(Envelope::ok(service::list(state.kernel(), &viewer, query).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/chat/unread", operation_id = "owner_chat_unread", tag = "chat",
    params(ScopeQuery),
    responses((status = 200, body = Envelope<UnreadView>), (status = 401, body = ErrorBody))
)]
pub async fn unread<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Query<ScopeQuery>, QueryRejection>,
) -> Result<Json<Envelope<UnreadView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = query(input)?;
    let viewer = access::owner(&actor, query.owner_id.as_deref())?;
    Ok(Json(Envelope::ok(service::unread(state.kernel(), &viewer).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/chat/conversations", operation_id = "owner_chat_start", tag = "chat",
    params(ScopeQuery), request_body = StartConversation,
    responses((status = 200, body = Envelope<ChatConversationView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn start<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
    input: std::result::Result<Json<StartConversation>, JsonRejection>,
) -> Result<Json<Envelope<ChatConversationView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = query(scope)?;
    let viewer = access::owner(&actor, query.owner_id.as_deref())?;
    let input = body(input)?;
    Ok(Json(Envelope::ok(service::start(state.kernel(), &actor, &viewer, input).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/owner/chat/conversations/{conversationId}/messages", operation_id = "owner_chat_messages", tag = "chat",
    params(("conversationId" = String, Path), MessageQuery),
    responses((status = 200, body = Envelope<ConversationMessages>), (status = 404, body = ErrorBody))
)]
pub async fn messages<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    input: std::result::Result<Query<MessageQuery>, QueryRejection>,
) -> Result<Json<Envelope<ConversationMessages>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = query(input)?;
    let viewer = access::owner(&actor, query.owner_id.as_deref())?;
    let (conversation, messages) = service::messages(state.kernel(), &viewer, &conversation_id, query).await?;
    Ok(Json(Envelope::ok(ConversationMessages { conversation, messages }, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/chat/conversations/{conversationId}/messages", operation_id = "owner_chat_send", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery), request_body = SendMessage,
    responses((status = 200, body = Envelope<ChatMessageView>), (status = 400, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody), (status = 429, body = ErrorBody))
)]
pub async fn send<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
    input: std::result::Result<Json<SendMessage>, JsonRejection>,
) -> Result<Json<Envelope<ChatMessageView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = query(scope)?;
    actor.ensure_writable()?;
    let viewer = access::owner(&actor, query.owner_id.as_deref())?;
    let input = body(input)?;
    Ok(Json(Envelope::ok(service::send(state.kernel(), &viewer, &conversation_id, &input.body, input.image).await?, request_id)))
}

#[utoipa::path(
    post, path = "/api/owner/chat/conversations/{conversationId}/read", operation_id = "owner_chat_read", tag = "chat",
    params(("conversationId" = String, Path), ScopeQuery),
    responses((status = 200, body = Envelope<ReadView>), (status = 404, body = ErrorBody))
)]
pub async fn read<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(conversation_id): Path<String>,
    scope: std::result::Result<Query<ScopeQuery>, QueryRejection>,
) -> Result<Json<Envelope<ReadView>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = query(scope)?;
    let viewer = access::owner(&actor, query.owner_id.as_deref())?;
    Ok(Json(Envelope::ok(service::mark_read(state.kernel(), &viewer, &conversation_id).await?, request_id)))
}
