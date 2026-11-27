use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::paging::PageRequest;
use kernel::{KernelState, Page};
use serde::Deserialize;
use utoipa::IntoParams;

use super::agreements::{self, AgreementInput, AgreementView};

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct AgreementListQuery {
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn page(input: std::result::Result<Query<AgreementListQuery>, QueryRejection>) -> Result<(Option<String>, PageRequest)> {
    let Query(value) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok((value.status, PageRequest { page: value.page.unwrap_or(1), page_size: value.page_size.unwrap_or(20) }))
}

#[utoipa::path(
    get, path = "/api/admin/agreements", operation_id = "admin_agreements_list",
    params(AgreementListQuery),
    responses((status = 200, body = Envelope<Page<AgreementView>>), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Query<AgreementListQuery>, QueryRejection>) -> Result<Json<Envelope<Page<AgreementView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let (status, page_request) = page(input)?;
    Ok(Json(Envelope::ok(agreements::admin_list(state.kernel().db.pool(), &actor, status.as_deref(), page_request).await?, id)))
}

#[utoipa::path(
    post, path = "/api/admin/agreements", operation_id = "admin_agreements_create", request_body = AgreementInput,
    responses((status = 200, body = Envelope<AgreementView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn create<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Json<AgreementInput>, JsonRejection>) -> Result<Json<Envelope<AgreementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(agreements::create(state.kernel().db.pool(), &actor, body(input)?).await?, id)))
}

#[utoipa::path(
    post, path = "/api/admin/agreements/{agreementId}/publish", operation_id = "admin_agreements_publish",
    params(("agreementId" = String, Path)),
    responses((status = 200, body = Envelope<AgreementView>), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn publish<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(agreement_id): Path<String>) -> Result<Json<Envelope<AgreementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(agreements::publish(state.kernel().db.pool(), &actor, &agreement_id).await?, id)))
}

#[utoipa::path(
    post, path = "/api/admin/agreements/{agreementId}/retire", operation_id = "admin_agreements_retire",
    params(("agreementId" = String, Path)),
    responses((status = 200, body = Envelope<AgreementView>), (status = 403, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn retire<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(agreement_id): Path<String>) -> Result<Json<Envelope<AgreementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(agreements::retire(state.kernel().db.pool(), &actor, &agreement_id).await?, id)))
}
