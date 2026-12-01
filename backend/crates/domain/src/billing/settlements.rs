use axum::extract::rejection::QueryRejection;
use axum::extract::{Path, Query, State};
use axum::Json;
use chrono::{DateTime, NaiveDate, Utc};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{BILLING_READ, BILLING_SETTLEMENTS};
use kernel::{Kernel, KernelState};
use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use utoipa::{IntoParams, ToSchema};

use super::scope;

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct SettlementQuery {
    pub owner_id: String,
    pub state: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SettlementView {
    pub id: String,
    pub record_number: String,
    pub period_from: NaiveDate,
    pub period_to: NaiveDate,
    pub reservation_count: i32,
    pub commission_total: String,
    pub state: String,
    pub payment_ref: Option<String>,
    pub reason_code: Option<String>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SettlementItemView {
    pub id: String,
    pub reservation_id: String,
    pub reservation_reference: Option<String>,
    pub rate_bps: i32,
    pub base_amount: String,
    pub commission_amount: String,
    pub earned_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SettlementDetailView {
    #[serde(flatten)]
    pub settlement: SettlementView,
    pub items: Vec<SettlementItemView>,
}

pub(crate) const SETTLEMENT_COLUMNS: &str = r#"id, 'S' || CASE city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(record_number::text, 5, '0') AS record_number, "periodFrom" AS period_from, "periodTo" AS period_to,
    "reservationCount" AS reservation_count, "commissionTotal"::text AS commission_total, state,
    "paymentRef" AS payment_ref, "reasonCode" AS reason_code, version, "createdAt" AS created_at, "updatedAt" AS updated_at"#;

async fn authorize(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<()> {
    if owner_id.trim().is_empty() {
        return Err(Error::bad_request(super::messages::OWNER_REQUIRED));
    }
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(super::messages::OWNER_NOT_FOUND));
    }
    actor.require_scoped(BILLING_READ, Some(owner_id), None)?;
    scope::ensure_owner(pool, owner_id, actor.city).await
}

async fn list(pool: &PgPool, city: kernel::City, owner_id: &str, state: Option<&str>, page: PageRequest) -> Result<Page<SettlementView>> {
    let total: i64 = sqlx::query_scalar(r#"SELECT COUNT(*) FROM stay_commission_batches WHERE "operatorId" = $1 AND city_id = $2 AND ($3::text IS NULL OR state = $3)"#)
        .bind(owner_id)
        .bind(city.code())
        .bind(state)
        .fetch_one(pool)
        .await?;
    let sql = format!(r#"SELECT {SETTLEMENT_COLUMNS} FROM stay_commission_batches
        WHERE "operatorId" = $1 AND city_id = $2 AND ($3::text IS NULL OR state = $3)
        ORDER BY "periodTo" DESC, "createdAt" DESC, id LIMIT $4 OFFSET $5"#);
    let items = sqlx::query_as::<_, SettlementView>(&sql)
        .bind(owner_id)
        .bind(city.code())
        .bind(state)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub(crate) async fn detail(pool: &PgPool, city: kernel::City, owner_id: &str, batch_id: &str) -> Result<SettlementDetailView> {
    let sql = format!(r#"SELECT {SETTLEMENT_COLUMNS} FROM stay_commission_batches
        WHERE id = $1 AND "operatorId" = $2 AND city_id = $3"#);
    let settlement = sqlx::query_as::<_, SettlementView>(&sql)
        .bind(batch_id)
        .bind(owner_id)
        .bind(city.code())
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| Error::not_found(super::messages::SETTLEMENT_NOT_FOUND))?;
    let items = sqlx::query_as::<_, SettlementItemView>(
        r#"SELECT i.id, i."reservationId" AS reservation_id, 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0') AS reservation_reference,
                  i."rateBps" AS rate_bps, i."baseAmount"::text AS base_amount,
                  i."commissionAmount"::text AS commission_amount, i."earnedAt" AS earned_at
           FROM stay_commission_batch_items i
           LEFT JOIN stay_reservations r ON r.id = i."reservationId"
           WHERE i."batchId" = $1 ORDER BY i."earnedAt", i.id"#,
    )
    .bind(batch_id)
    .fetch_all(pool)
    .await?;
    Ok(SettlementDetailView { settlement, items })
}

pub async fn list_settlements(kernel: &Kernel, actor: &Actor, query: SettlementQuery) -> Result<Page<SettlementView>> {
    actor.require(BILLING_READ)?;
    authorize(kernel.db.pool(), actor, &query.owner_id).await?;
    let page = PageRequest { page: query.page.unwrap_or(1), page_size: query.page_size.unwrap_or(20) }.validated()?;
    list(kernel.db.pool(), actor.city, query.owner_id.trim(), query.state.as_deref(), page).await
}

pub async fn get_settlement(kernel: &Kernel, actor: &Actor, batch_id: &str, owner_id: &str) -> Result<SettlementDetailView> {
    actor.require(BILLING_READ)?;
    authorize(kernel.db.pool(), actor, owner_id).await?;
    detail(kernel.db.pool(), actor.city, owner_id.trim(), batch_id).await
}

#[utoipa::path(
    get, path = "/api/owner/commission-settlements", operation_id = "owner_commission_settlements_list",
    params(SettlementQuery),
    responses((status = 200, body = Envelope<Page<SettlementView>>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn settlements<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, query: std::result::Result<Query<SettlementQuery>, QueryRejection>) -> Result<Json<Envelope<Page<SettlementView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(list_settlements(state.kernel(), &actor, query).await?, id)))
}

#[utoipa::path(
    get, path = "/api/owner/commission-settlements/{settlementId}", operation_id = "owner_commission_settlements_get",
    params(("settlementId" = String, Path), ("ownerId" = String, Query)),
    responses((status = 200, body = Envelope<SettlementDetailView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn settlement<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(settlement_id): Path<String>, query: std::result::Result<Query<OwnerQuery>, QueryRejection>) -> Result<Json<Envelope<SettlementDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(get_settlement(state.kernel(), &actor, &settlement_id, &query.owner_id).await?, id)))
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct OwnerQuery {
    pub owner_id: String,
}

pub async fn admin_list(kernel: &Kernel, actor: &Actor, query: SettlementQuery) -> Result<Page<SettlementView>> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    if query.owner_id.trim().is_empty() {
        return Err(Error::bad_request(super::messages::OWNER_REQUIRED));
    }
    scope::ensure_owner(kernel.db.pool(), query.owner_id.trim(), actor.city).await?;
    let page = PageRequest { page: query.page.unwrap_or(1), page_size: query.page_size.unwrap_or(20) }.validated()?;
    list(kernel.db.pool(), actor.city, query.owner_id.trim(), query.state.as_deref(), page).await
}

pub async fn admin_get(kernel: &Kernel, actor: &Actor, batch_id: &str, owner_id: &str) -> Result<SettlementDetailView> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    scope::ensure_owner(kernel.db.pool(), owner_id, actor.city).await?;
    detail(kernel.db.pool(), actor.city, owner_id, batch_id).await
}

#[utoipa::path(
    get, path = "/api/admin/commission-settlements", operation_id = "admin_commission_settlements_list",
    params(SettlementQuery),
    responses((status = 200, body = Envelope<Page<SettlementView>>), (status = 403, body = ErrorBody))
)]
pub async fn admin_settlements<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, query: std::result::Result<Query<SettlementQuery>, QueryRejection>) -> Result<Json<Envelope<Page<SettlementView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(admin_list(state.kernel(), &actor, query).await?, id)))
}

#[utoipa::path(
    get, path = "/api/admin/commission-settlements/{settlementId}", operation_id = "admin_commission_settlements_get",
    params(("settlementId" = String, Path), ("ownerId" = String, Query)),
    responses((status = 200, body = Envelope<SettlementDetailView>), (status = 403, body = ErrorBody))
)]
pub async fn admin_settlement<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(settlement_id): Path<String>, query: std::result::Result<Query<OwnerQuery>, QueryRejection>) -> Result<Json<Envelope<SettlementDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(admin_get(state.kernel(), &actor, &settlement_id, &query.owner_id).await?, id)))
}

#[cfg(test)]
mod number_tests {
    use super::SETTLEMENT_COLUMNS;
    use kernel::numbering::{sql_display, NumberScope};

    #[test]
    fn settlement_columns_use_the_kernel_display_format() {
        assert!(SETTLEMENT_COLUMNS.contains(&sql_display(NumberScope::Settlement, "city_id", "record_number")));
    }
}
