use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::{self, NumberScope};
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{PLANS_PURCHASE, PLANS_READ};
use serde_json::json;

use super::events;
use crate::currency_rates::quote;
use super::messages::{
    PLAN_NOT_AVAILABLE, PLAN_NOT_FOUND, PLAN_OWNER_NOT_ACTIVE, PLAN_OWNER_NOT_FOUND, PLAN_PAYMENT_INVALID_STATUS,
    PLAN_PAYMENT_NOT_FOUND, PLAN_PAYMENT_PENDING_EXISTS, PLAN_VERSION_CONFLICT,
};
use super::query;
use super::query_payment;
use super::quota;
use super::types::{
    PlanPaymentActionInput, PaymentQuery, PlanPaymentRequestInput, PlanPaymentView, PlanQuotaView, ACTIVE, CANCELLED, PENDING,
};
use super::validators;

const PENDING_INDEX: &str = "plan_payments_one_pending_idx";

async fn authorize(kernel: &Kernel, actor: &Actor, owner_id: &str, permission: &str) -> Result<City> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(PLAN_OWNER_NOT_FOUND));
    }
    actor.require_scoped(permission, Some(owner_id), None)?;
    let (status, city) = query::owner_state(kernel.db.pool(), owner_id)
        .await?
        .ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    let city = City::from_code(&city)?;
    actor.ensure_city(city)?;
    if status != "ACTIVE" {
        return Err(Error::conflict(PLAN_OWNER_NOT_ACTIVE));
    }
    Ok(city)
}

pub async fn quota_view(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<PlanQuotaView> {
    authorize(kernel, actor, owner_id, PLANS_READ).await?;
    quota::view(kernel.db.pool(), owner_id).await
}

pub async fn list_payments(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    filter: PaymentQuery,
    page: PageRequest,
) -> Result<Page<PlanPaymentView>> {
    let city = authorize(kernel, actor, owner_id, PLANS_READ).await?;
    let status = filter.status.as_deref().map(validators::payment_status).transpose()?;
    let page = page.validated()?;
    let (rows, total) = query_payment::list(kernel.db.pool(), city, Some(owner_id), status, None, page).await?;
    Ok(Page::new(rows.into_iter().map(PlanPaymentView::from).collect(), total, page))
}

pub async fn request_payment(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    input: PlanPaymentRequestInput,
) -> Result<PlanPaymentView> {
    actor.ensure_writable()?;
    let city = authorize(kernel, actor, owner_id, PLANS_PURCHASE).await?;
    let payment_ref = validators::payment_ref(&input.payment_ref)?;
    let note = validators::note(input.note)?;
    let currency = quote::parse(input.currency.as_deref())?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let plan = query::lock(&mut tx, &input.plan_id).await?.ok_or_else(|| Error::not_found(PLAN_NOT_FOUND))?;
    if plan.is_free || plan.status != ACTIVE {
        return Err(Error::conflict(PLAN_NOT_AVAILABLE));
    }
    let charge = quote::from_cdf(pool, plan.price_cdf, &currency).await?;
    let id = new_id("payment");
    let number = numbering::issue(&mut tx, NumberScope::PlanPayment, city).await?;
    let inserted = sqlx::query(
        "INSERT INTO plan_payments (id, city_id, owner_id, plan_id, amount_cdf, currency, charged_amount, rate_scaled, status, method, payment_ref, note, requested_by, record_number) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING', 'MANUAL', $9, $10, $11, $12)",
    )
    .bind(&id)
    .bind(city.code())
    .bind(owner_id)
    .bind(&plan.id)
    .bind(plan.price_cdf)
    .bind(&charge.currency)
    .bind(charge.amount)
    .bind(charge.rate_scaled)
    .bind(&payment_ref)
    .bind(note.as_deref())
    .bind(actor.user_id().as_str())
    .bind(number.value)
    .execute(&mut *tx)
    .await;
    if let Err(error) = inserted {
        if matches!(&error, sqlx::Error::Database(database) if database.code().as_deref() == Some("23505") && database.constraint() == Some(PENDING_INDEX)) {
            return Err(Error::conflict(PLAN_PAYMENT_PENDING_EXISTS));
        }
        return Err(error.into());
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "plan_payment.request",
        resource_type: "plan_payment",
        resource_id: &id,
        reason: None,
        change: json!({ "ownerId": owner_id, "planId": plan.id, "amountCdf": plan.price_cdf, "currency": charge.currency, "chargedAmount": charge.amount }),
    })
    .await?;
    let row = query_payment::lock(&mut tx, &id).await?.ok_or_else(|| Error::not_found(PLAN_PAYMENT_NOT_FOUND))?;
    outbox::enqueue(&mut tx, city, "plan_payment", &id, "plan.payment_requested",
        events::payment_data(&row, None, None)).await?;
    tx.commit().await?;
    Ok(row.into())
}

pub async fn cancel_payment(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    payment_id: &str,
    input: PlanPaymentActionInput,
) -> Result<PlanPaymentView> {
    actor.ensure_writable()?;
    authorize(kernel, actor, owner_id, PLANS_PURCHASE).await?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let payment = query_payment::lock(&mut tx, payment_id)
        .await?
        .filter(|payment| payment.owner_id == owner_id)
        .ok_or_else(|| Error::not_found(PLAN_PAYMENT_NOT_FOUND))?;
    if payment.version != input.expected_version {
        return Err(Error::conflict(PLAN_VERSION_CONFLICT));
    }
    if payment.status != PENDING {
        return Err(Error::conflict(PLAN_PAYMENT_INVALID_STATUS).with_params(json!({ "status": payment.status })));
    }
    sqlx::query("UPDATE plan_payments SET status = $2, version = version + 1, updated_at = now() WHERE id = $1")
        .bind(payment_id)
        .bind(CANCELLED)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "plan_payment.cancel",
        resource_type: "plan_payment",
        resource_id: payment_id,
        reason: None,
        change: json!({ "from": PENDING, "to": CANCELLED }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "plan_payment", payment_id, "plan.payment_cancelled",
        events::payment_data(&payment, owner_user, None)).await?;
    tx.commit().await?;
    let row = query_payment::find(pool, payment_id).await?.ok_or_else(|| Error::not_found(PLAN_PAYMENT_NOT_FOUND))?;
    Ok(row.into())
}
