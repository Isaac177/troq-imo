use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use chrono::NaiveDate;
use kernel::audit::{self, AuditEntry};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::ids::new_id;
use kernel::permissions::names::BILLING_SETTLEMENTS;
use kernel::{Kernel, KernelState};
use serde::Deserialize;
use serde_json::json;
use sqlx::{FromRow, PgPool};
use utoipa::ToSchema;

use super::messages::{OWNER_NOT_FOUND, SETTLEMENT_EMPTY, SETTLEMENT_STATE_INVALID};
use super::settlements::{OwnerQuery, SettlementDetailView, SettlementView};

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateSettlementInput {
    pub owner_id: String,
    pub period_from: NaiveDate,
    pub period_to: NaiveDate,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SettlementActionInput {
    pub expected_version: i32,
    pub payment_ref: Option<String>,
    pub reason_code: Option<String>,
}

#[derive(Debug, FromRow)]
struct EarnedCommission {
    reservation_id: String,
    amount: String,
    created_at: chrono::DateTime<chrono::Utc>,
    rate_bps: i32,
    total_amount: String,
}

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn required(value: &Option<String>, max: usize) -> Result<String> {
    let value = value.as_deref().unwrap_or_default().trim();
    if value.is_empty() || value.chars().count() > max {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    Ok(value.to_string())
}

async fn owner_in_city(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<()> {
    let active: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1 AND city_id = $2)")
        .bind(owner_id)
        .bind(actor.city.code())
        .fetch_one(pool)
        .await?;
    if active {
        Ok(())
    } else {
        Err(Error::not_found(OWNER_NOT_FOUND))
    }
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: CreateSettlementInput) -> Result<SettlementDetailView> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    if input.period_from > input.period_to {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    let pool = kernel.db.pool();
    owner_in_city(pool, actor, &input.owner_id).await?;
    let rows = sqlx::query_as::<_, EarnedCommission>(
        r#"SELECT e."reservationId" AS reservation_id, (-e.amount)::text AS amount, e."createdAt" AS created_at,
                  r."commissionRateBps" AS rate_bps, r."totalAmount"::text AS total_amount
           FROM stay_credit_entries e
           JOIN stay_reservations r ON r.id = e."reservationId"
           WHERE e."operatorId" = $1 AND e.city_id = $2 AND e."entryType" = 'COMMISSION'
             AND e."createdAt"::date >= $3 AND e."createdAt"::date <= $4
             AND NOT EXISTS (SELECT 1 FROM stay_commission_batch_items i WHERE i."reservationId" = e."reservationId")
           ORDER BY e."createdAt", e.id"#,
    )
    .bind(&input.owner_id)
    .bind(actor.city.code())
    .bind(input.period_from)
    .bind(input.period_to)
    .fetch_all(pool)
    .await?;
    if rows.is_empty() {
        return Err(Error::conflict(SETTLEMENT_EMPTY));
    }
    let total: f64 = rows.iter().map(|row| row.amount.parse::<f64>().unwrap_or(0.0)).sum();
    let total_text = format!("{:.2}", total);
    let id = new_id("batch");
    let reference = format!("CB-{}", id.chars().skip(6).take(12).collect::<String>());
    let mut tx = pool.begin().await?;
    let issued = kernel::numbering::issue(&mut tx, kernel::numbering::NumberScope::Settlement, actor.city).await?;
    sqlx::query(
        r#"INSERT INTO stay_commission_batches (id, city_id, reference, "operatorId", "periodFrom", "periodTo",
             "reservationCount", "commissionTotal", state, "createdByUserId", record_number) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING', $9, $10)"#,
    )
    .bind(&id)
    .bind(actor.city.code())
    .bind(reference)
    .bind(&input.owner_id)
    .bind(input.period_from)
    .bind(input.period_to)
    .bind(rows.len() as i32)
    .bind(&total_text)
    .bind(actor.user_id().as_str())
    .bind(issued.value)
    .execute(&mut *tx)
    .await?;
    for row in &rows {
        let commission = format!("{:.2}", row.amount.parse::<f64>().unwrap_or(0.0));
        sqlx::query(
            r#"INSERT INTO stay_commission_batch_items (id, city_id, "batchId", "reservationId", "operatorId", "rateBps", "baseAmount", "commissionAmount", "earnedAt")
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)"#,
        )
        .bind(new_id("batchitem"))
        .bind(actor.city.code())
        .bind(&id)
        .bind(&row.reservation_id)
        .bind(&input.owner_id)
        .bind(row.rate_bps)
        .bind(&row.total_amount)
        .bind(commission)
        .bind(row.created_at)
        .execute(&mut *tx)
        .await?;
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "commission.batch_created",
        resource_type: "commission_batch",
        resource_id: &id,
        reason: None,
        change: json!({ "ownerId": input.owner_id, "count": rows.len(), "total": total_text }),
    })
    .await?;
    tx.commit().await?;
    super::settlements::detail(kernel.db.pool(), actor.city, &input.owner_id, &id).await
}

async fn transition(pool: &PgPool, actor: &Actor, owner_id: &str, batch_id: &str, input: &SettlementActionInput, next: &str, reason: Option<&str>, guard: &str) -> Result<SettlementView> {
    let mut tx = pool.begin().await?;
    let sql = format!(
        r#"UPDATE stay_commission_batches SET state = $4, "stateChangedByUserId" = $5,
             "paymentRef" = COALESCE($6, "paymentRef"), "reasonCode" = COALESCE($7, "reasonCode"),
             version = version + 1, "updatedAt" = now()
           WHERE id = $1 AND "operatorId" = $2 AND city_id = $3 AND version = $8 AND {guard}"#,
    );
    let updated = sqlx::query(&sql)
    .bind(batch_id)
    .bind(owner_id)
    .bind(actor.city.code())
    .bind(next)
    .bind(actor.user_id().as_str())
    .bind(None::<String>)
    .bind(reason)
    .bind(input.expected_version)
    .execute(&mut *tx)
    .await?;
    if updated.rows_affected() == 0 {
        return Err(Error::conflict(SETTLEMENT_STATE_INVALID));
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "commission.batch_state",
        resource_type: "commission_batch",
        resource_id: batch_id,
        reason,
        change: json!({ "state": next, "ownerId": owner_id }),
    })
    .await?;
    tx.commit().await?;
    let sql = format!("SELECT {} FROM stay_commission_batches WHERE id = $1", super::settlements::SETTLEMENT_COLUMNS);
    sqlx::query_as::<_, SettlementView>(&sql)
        .bind(batch_id)
        .fetch_one(pool)
        .await
        .map_err(Into::into)
}

pub async fn approve(kernel: &Kernel, actor: &Actor, owner_id: &str, batch_id: &str, input: SettlementActionInput) -> Result<SettlementView> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    owner_in_city(kernel.db.pool(), actor, owner_id).await?;
    transition(kernel.db.pool(), actor, owner_id, batch_id, &input, "APPROVED", None, "state = 'PENDING'").await
}

pub async fn pay(kernel: &Kernel, actor: &Actor, owner_id: &str, batch_id: &str, input: SettlementActionInput) -> Result<SettlementView> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    owner_in_city(kernel.db.pool(), actor, owner_id).await?;
    let reference = required(&input.payment_ref, 120)?;
    let expected_version = input.expected_version;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let updated = sqlx::query(
        r#"UPDATE stay_commission_batches SET state = 'PAID', "stateChangedByUserId" = $4, "paymentRef" = $5,
             version = version + 1, "updatedAt" = now()
           WHERE id = $1 AND "operatorId" = $2 AND city_id = $3 AND version = $6 AND state = 'APPROVED'"#,
    )
    .bind(batch_id)
    .bind(owner_id)
    .bind(actor.city.code())
    .bind(actor.user_id().as_str())
    .bind(&reference)
    .bind(expected_version)
    .execute(&mut *tx)
    .await?;
    if updated.rows_affected() == 0 {
        return Err(Error::conflict(SETTLEMENT_STATE_INVALID));
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "commission.batch_paid",
        resource_type: "commission_batch",
        resource_id: batch_id,
        reason: None,
        change: json!({ "ownerId": owner_id, "paymentRef": reference }),
    })
    .await?;
    tx.commit().await?;
    let sql = format!("SELECT {} FROM stay_commission_batches WHERE id = $1", super::settlements::SETTLEMENT_COLUMNS);
    sqlx::query_as::<_, SettlementView>(&sql).bind(batch_id).fetch_one(pool).await.map_err(Into::into)
}

pub async fn fail(kernel: &Kernel, actor: &Actor, owner_id: &str, batch_id: &str, input: SettlementActionInput) -> Result<SettlementView> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    owner_in_city(kernel.db.pool(), actor, owner_id).await?;
    let reason = required(&input.reason_code, 32)?;
    transition(kernel.db.pool(), actor, owner_id, batch_id, &input, "FAILED", Some(&reason), "state IN ('PENDING', 'APPROVED')").await
}

#[utoipa::path(
    post, path = "/api/admin/commission-settlements", operation_id = "admin_commission_settlements_create",
    request_body = CreateSettlementInput,
    responses((status = 200, body = Envelope<SettlementDetailView>), (status = 409, body = ErrorBody))
)]
pub async fn create_handler<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, input: std::result::Result<Json<CreateSettlementInput>, JsonRejection>) -> Result<Json<Envelope<SettlementDetailView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(create(state.kernel(), &actor, body(input)?).await?, id)))
}

#[utoipa::path(
    post, path = "/api/admin/commission-settlements/{batchId}/approve", operation_id = "admin_commission_settlements_approve",
    params(("batchId" = String, Path), ("ownerId" = String, Query)), request_body = SettlementActionInput,
    responses((status = 200, body = Envelope<SettlementView>), (status = 409, body = ErrorBody))
)]
pub async fn approve_handler<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(batch_id): Path<String>, query: std::result::Result<Query<OwnerQuery>, QueryRejection>, input: std::result::Result<Json<SettlementActionInput>, JsonRejection>) -> Result<Json<Envelope<SettlementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(approve(state.kernel(), &actor, &query.owner_id, &batch_id, body(input)?).await?, id)))
}

#[utoipa::path(
    post, path = "/api/admin/commission-settlements/{batchId}/pay", operation_id = "admin_commission_settlements_pay",
    params(("batchId" = String, Path), ("ownerId" = String, Query)), request_body = SettlementActionInput,
    responses((status = 200, body = Envelope<SettlementView>), (status = 409, body = ErrorBody))
)]
pub async fn pay_handler<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(batch_id): Path<String>, query: std::result::Result<Query<OwnerQuery>, QueryRejection>, input: std::result::Result<Json<SettlementActionInput>, JsonRejection>) -> Result<Json<Envelope<SettlementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(pay(state.kernel(), &actor, &query.owner_id, &batch_id, body(input)?).await?, id)))
}

#[utoipa::path(
    post, path = "/api/admin/commission-settlements/{batchId}/fail", operation_id = "admin_commission_settlements_fail",
    params(("batchId" = String, Path), ("ownerId" = String, Query)), request_body = SettlementActionInput,
    responses((status = 200, body = Envelope<SettlementView>), (status = 409, body = ErrorBody))
)]
pub async fn fail_handler<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(batch_id): Path<String>, query: std::result::Result<Query<OwnerQuery>, QueryRejection>, input: std::result::Result<Json<SettlementActionInput>, JsonRejection>) -> Result<Json<Envelope<SettlementView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let Query(query) = query.map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))?;
    Ok(Json(Envelope::ok(fail(state.kernel(), &actor, &query.owner_id, &batch_id, body(input)?).await?, id)))
}
