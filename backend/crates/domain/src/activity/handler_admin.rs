use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Query, State};
use kernel::audit::{self, AuditEntry};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::PageRequest;
use kernel::permissions::names::{ANALYTICS_READ, DATA_PURGE};
use serde_json::json;

use super::types::{DaysQuery, InsightsView, MaintenanceView, RetentionInput, RetentionView, SessionsQuery};
use super::{insights, maintenance};

fn query<T>(input: std::result::Result<Query<T>, QueryRejection>) -> Result<T> {
    input.map(|Query(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn view(data: serde_json::Value, request_id: String) -> Json<Envelope<InsightsView>> {
    Json(Envelope::ok(InsightsView { data }, request_id))
}

#[utoipa::path(
    get, path = "/api/admin/insights/visitors", operation_id = "admin_insights_visitors", tag = "activity", params(DaysQuery),
    responses((status = 200, body = Envelope<InsightsView>), (status = 403, body = ErrorBody))
)]
pub async fn visitors<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, params: std::result::Result<Query<DaysQuery>, QueryRejection>) -> Result<Json<Envelope<InsightsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(ANALYTICS_READ)?;
    Ok(view(insights::visitors(state.kernel().db.pool(), query(params)?.days).await?, request_id))
}

#[utoipa::path(
    get, path = "/api/admin/insights/live", operation_id = "admin_insights_live", tag = "activity",
    responses((status = 200, body = Envelope<InsightsView>), (status = 403, body = ErrorBody))
)]
pub async fn live<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<InsightsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(ANALYTICS_READ)?;
    Ok(view(insights::live(state.kernel().db.pool()).await?, request_id))
}

#[utoipa::path(
    get, path = "/api/admin/insights/search", operation_id = "admin_insights_search", tag = "activity", params(DaysQuery),
    responses((status = 200, body = Envelope<InsightsView>), (status = 403, body = ErrorBody))
)]
pub async fn search<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, params: std::result::Result<Query<DaysQuery>, QueryRejection>) -> Result<Json<Envelope<InsightsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(ANALYTICS_READ)?;
    Ok(view(insights::search(state.kernel().db.pool(), query(params)?.days).await?, request_id))
}

#[utoipa::path(
    get, path = "/api/admin/insights/favourites", operation_id = "admin_insights_favourites", tag = "activity", params(DaysQuery),
    responses((status = 200, body = Envelope<InsightsView>), (status = 403, body = ErrorBody))
)]
pub async fn favourites<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, params: std::result::Result<Query<DaysQuery>, QueryRejection>) -> Result<Json<Envelope<InsightsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(ANALYTICS_READ)?;
    Ok(view(insights::favourites(state.kernel().db.pool(), query(params)?.days).await?, request_id))
}

#[utoipa::path(
    get, path = "/api/admin/insights/sessions", operation_id = "admin_insights_sessions", tag = "activity", params(SessionsQuery),
    responses((status = 200, body = Envelope<InsightsView>), (status = 403, body = ErrorBody))
)]
pub async fn sessions<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, params: std::result::Result<Query<SessionsQuery>, QueryRejection>) -> Result<Json<Envelope<InsightsView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(ANALYTICS_READ)?;
    let params = query(params)?;
    let default = PageRequest::default();
    let page = PageRequest { page: params.page.unwrap_or(default.page), page_size: params.page_size.unwrap_or(default.page_size) }.validated()?;
    let result = insights::sessions(state.kernel().db.pool(), params.active.unwrap_or(false), params.device_id.as_deref(), page).await?;
    let data = serde_json::to_value(result).map_err(|error| Error::internal(error.to_string()))?;
    Ok(view(data, request_id))
}

#[utoipa::path(
    get, path = "/api/admin/insights/retention", operation_id = "admin_insights_retention", tag = "activity",
    responses((status = 200, body = Envelope<RetentionView>), (status = 403, body = ErrorBody))
)]
pub async fn retention<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<RetentionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(ANALYTICS_READ)?;
    Ok(Json(Envelope::ok(insights::retention(state.kernel().db.pool()).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/insights/retention", operation_id = "admin_insights_retention_set", tag = "activity", request_body = RetentionInput,
    responses((status = 200, body = Envelope<RetentionView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn set_retention<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, input: std::result::Result<Json<RetentionInput>, JsonRejection>) -> Result<Json<Envelope<RetentionView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(DATA_PURGE)?;
    let Json(input) = input.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    let pool = state.kernel().db.pool();
    let result = maintenance::set_retention(pool, input.days, actor.user_id().as_str()).await?;
    let mut tx = pool.begin().await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "activity.retention_changed",
        resource_type: "activity_settings",
        resource_id: "RETENTION_DAYS",
        reason: None,
        change: json!({ "days": input.days }),
    })
    .await?;
    tx.commit().await?;
    Ok(Json(Envelope::ok(result, request_id)))
}

#[utoipa::path(
    post, path = "/api/admin/insights/maintenance", operation_id = "admin_insights_maintenance", tag = "activity",
    responses((status = 200, body = Envelope<MaintenanceView>), (status = 403, body = ErrorBody))
)]
pub async fn run_maintenance<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<MaintenanceView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    actor.require_platform(DATA_PURGE)?;
    Ok(Json(Envelope::ok(maintenance::run(state.kernel().db.pool()).await?, request_id)))
}
