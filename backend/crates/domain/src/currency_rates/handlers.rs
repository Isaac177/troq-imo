use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::codes::MALFORMED_REQUEST;
use kernel::error::{Error, ErrorBody, Result};
use kernel::kernel::KernelState;

use super::service;
use super::types::{PublicRateView, SetRateInput};

#[utoipa::path(
    get, path = "/api/public/currency-rates", operation_id = "currency_rates_current", tag = "currency_rates",
    responses((status = 200, body = Envelope<Vec<PublicRateView>>))
)]
pub async fn current<S>(State(state): State<S>, RequestId(request_id): RequestId) -> Result<Json<Envelope<Vec<PublicRateView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::public_current(state.kernel()).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/currency-rates/{currency}", operation_id = "admin_currency_rates_set", tag = "currency_rates",
    params(("currency" = String, Path)), request_body = SetRateInput,
    responses((status = 200, body = Envelope<PublicRateView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn set<S>(
    State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(currency): Path<String>,
    input: std::result::Result<Json<SetRateInput>, JsonRejection>,
) -> Result<Json<Envelope<PublicRateView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = input.map(|Json(value)| value).map_err(|_| Error::bad_request(MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(service::set(state.kernel(), &actor, &currency, input).await?, request_id)))
}
