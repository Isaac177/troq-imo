use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::Actor;
use kernel::envelope::Envelope;
use kernel::error::ErrorBody;
use kernel::{KernelState, Page};

use super::service;
use super::types::{TopupInput, TopupListQuery, TopupOwnerQuery, TopupView};
use crate::billing::http::extract::{body, paging, query, reply, Reply};

#[utoipa::path(
    post, path = "/api/owner/credits/topups", operation_id = "owner_credit_topup_start",
    request_body = TopupInput,
    responses((status = 200, body = Envelope<TopupView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn start<S: KernelState + Clone + Send + Sync + 'static>(
    State(state): State<S>,
    actor: Actor,
    input: std::result::Result<Json<TopupInput>, JsonRejection>,
) -> Reply<TopupView> {
    let view = service::start(state.kernel().db.pool(), &actor, body(input)?).await?;
    reply(view, &actor)
}

#[utoipa::path(
    get, path = "/api/owner/credits/topups", operation_id = "owner_credit_topups",
    params(TopupListQuery),
    responses((status = 200, body = Envelope<Page<TopupView>>), (status = 404, body = ErrorBody))
)]
pub async fn list<S: KernelState + Clone + Send + Sync + 'static>(
    State(state): State<S>,
    actor: Actor,
    params: std::result::Result<Query<TopupListQuery>, QueryRejection>,
) -> Reply<Page<TopupView>> {
    let params = query(params)?;
    let page = service::list(state.kernel().db.pool(), &actor, &params.owner_id, paging(params.page, params.page_size)).await?;
    reply(page, &actor)
}

#[utoipa::path(
    get, path = "/api/owner/credits/topups/{topup_id}", operation_id = "owner_credit_topup_status",
    params(("topup_id" = String, Path), TopupOwnerQuery),
    responses((status = 200, body = Envelope<TopupView>), (status = 404, body = ErrorBody))
)]
pub async fn status<S: KernelState + Clone + Send + Sync + 'static>(
    State(state): State<S>,
    actor: Actor,
    Path(topup_id): Path<String>,
    params: std::result::Result<Query<TopupOwnerQuery>, QueryRejection>,
) -> Reply<TopupView> {
    let params = query(params)?;
    let view = service::refresh(state.kernel().db.pool(), &actor, &params.owner_id, &topup_id).await?;
    reply(view, &actor)
}
