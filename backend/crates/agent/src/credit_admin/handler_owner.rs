use axum::extract::State;
use axum::Json;
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;
use kernel::permissions::names::PLANS_READ;

use crate::http::{paging, Params};
use crate::messages::AGENT_OWNER_NOT_FOUND;
use super::queries_ledger;
use super::types::AgentOwnerLedgerQuery;
use super::types_consumption::AgentLedgerRowView;

#[utoipa::path(
    get, path = "/api/owner/agent/credit-ledger", operation_id = "owner_agent_credit_ledger",
    params(AgentOwnerLedgerQuery),
    responses((status = 200, body = Envelope<Page<AgentLedgerRowView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn ledger<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Params(query): Params<AgentOwnerLedgerQuery>,
) -> Result<Json<Envelope<Page<AgentLedgerRowView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    if !actor.access.is_member_of(&query.owner_id) {
        return Err(Error::not_found(AGENT_OWNER_NOT_FOUND));
    }
    actor.require_scoped(PLANS_READ, Some(&query.owner_id), None)?;
    let page = paging(query.page, query.page_size)?;
    let (rows, total) = queries_ledger::ledger(state.kernel().db.pool(), actor.city.code(), &query.owner_id, page).await?;
    Ok(Json(Envelope::ok(Page::new(rows, total, page), request_id)))
}
