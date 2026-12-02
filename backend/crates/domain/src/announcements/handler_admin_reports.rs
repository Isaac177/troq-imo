use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::admin_view::{AdminReportItem, OfferReportDecision};
use super::extract;
use super::report_service;
use super::types::{AdminReportQuery, DecideReportInput};

#[utoipa::path(
    get, path = "/api/admin/listing-reports", operation_id = "admin_offer_reports_list", tag = "announcements",
    params(AdminReportQuery),
    responses((status = 200, body = Envelope<Page<AdminReportItem>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    query: std::result::Result<Query<AdminReportQuery>, QueryRejection>,
) -> Result<Json<Envelope<Page<AdminReportItem>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    let data = report_service::list(state.kernel(), &actor, query, page).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/listing-reports/{reportId}/decide", operation_id = "admin_offer_reports_decide", tag = "announcements",
    params(("reportId" = String, Path)), request_body = DecideReportInput,
    responses((status = 200, body = Envelope<OfferReportDecision>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn decide<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    Path(report_id): Path<String>,
    input: std::result::Result<Json<DecideReportInput>, JsonRejection>,
) -> Result<Json<Envelope<OfferReportDecision>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data =
        report_service::decide(state.kernel(), &actor, &report_id, extract::body(input)?).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
