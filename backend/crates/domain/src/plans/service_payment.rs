use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PLANS_APPROVE;
use serde_json::json;

use super::events;
use super::messages::{PLAN_PAYMENT_INVALID_STATUS, PLAN_PAYMENT_NOT_FOUND, PLAN_VERSION_CONFLICT};
use super::query_payment;
use super::types::{DecidePlanPaymentInput, PlanPaymentDecisionView, PaymentQuery, PlanPaymentView, APPROVED, PENDING, REJECTED};
use super::validators::{self, Decision};

pub async fn admin_list(kernel: &Kernel, actor: &Actor, filter: PaymentQuery, page: PageRequest) -> Result<Page<PlanPaymentView>> {
    actor.require_platform(PLANS_APPROVE)?;
    let status = filter.status.as_deref().map(validators::payment_status).transpose()?;
    let search = validators::search(filter.q.as_deref());
    let page = page.validated()?;
    let (rows, total) = query_payment::list(kernel.db.pool(), actor.city, None, status, search, page).await?;
    let owner_ids: Vec<String> = rows.iter().map(|row| row.owner_id.clone()).collect();
    let logos = crate::profile_images::owner_logos(kernel, &owner_ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let mut view = PlanPaymentView::from(row);
            view.owner_logo_url = logos.get(&view.owner_id).cloned();
            view
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn decide(
    kernel: &Kernel,
    actor: &Actor,
    payment_id: &str,
    input: DecidePlanPaymentInput,
) -> Result<PlanPaymentDecisionView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_APPROVE)?;
    let decision = validators::decision(&input.decision)?;
    let reason = validators::rejection_reason(decision, input.reason_code.as_deref())?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let payment = query_payment::lock(&mut tx, payment_id)
        .await?
        .ok_or_else(|| Error::not_found(PLAN_PAYMENT_NOT_FOUND))?;
    let city = kernel::City::from_code(&sqlx::query_scalar::<_, String>("SELECT city_id FROM plan_payments WHERE id = $1")
        .bind(payment_id)
        .fetch_one(&mut *tx)
        .await?)?;
    actor.ensure_city(city)?;
    if payment.version != input.expected_version {
        return Err(Error::conflict(PLAN_VERSION_CONFLICT));
    }
    if payment.status != PENDING {
        return Err(Error::conflict(PLAN_PAYMENT_INVALID_STATUS).with_params(json!({ "status": payment.status })));
    }
    let status = if decision == Decision::Approve { APPROVED } else { REJECTED };
    sqlx::query(
        "UPDATE plan_payments SET status = $2, reason_code = $3, decided_by = $4, decided_at = now(), version = version + 1, updated_at = now() WHERE id = $1",
    )
    .bind(payment_id)
    .bind(status)
    .bind(reason)
    .bind(actor.user_id().as_str())
    .execute(&mut *tx)
    .await?;
    let mut subscription_id = None;
    if decision == Decision::Approve {
        sqlx::query(
            "UPDATE owner_plan_subscriptions SET status = 'EXPIRED', ends_at = now(), updated_at = now() WHERE owner_id = $1 AND status = 'ACTIVE'",
        )
        .bind(&payment.owner_id)
        .execute(&mut *tx)
        .await?;
        let id = new_id("subscription");
        sqlx::query(
            r#"INSERT INTO owner_plan_subscriptions (id, city_id, owner_id, plan_id, status, started_at, ends_at, payment_id)
               SELECT $1, $2, $3, p.id, 'ACTIVE', now(), now() + make_interval(days => p.period_days), $4 FROM plans p WHERE p.id = $5"#,
        )
        .bind(&id)
        .bind(city.code())
        .bind(&payment.owner_id)
        .bind(payment_id)
        .bind(&payment.plan_id)
        .execute(&mut *tx)
        .await?;
        subscription_id = Some(id);
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "plan_payment.decide",
        resource_type: "plan_payment",
        resource_id: payment_id,
        reason,
        change: json!({ "from": PENDING, "to": status, "ownerId": payment.owner_id, "planId": payment.plan_id, "subscriptionId": subscription_id }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, &payment.owner_id).await?;
    let event = if decision == Decision::Approve { "plan.payment_approved" } else { "plan.payment_rejected" };
    outbox::enqueue(&mut tx, city, "plan_payment", payment_id, event, events::payment_data(&payment, owner_user, reason)).await?;
    tx.commit().await?;
    Ok(PlanPaymentDecisionView {
        id: payment_id.to_string(),
        status: status.to_string(),
        version: payment.version + 1,
        subscription_id,
    })
}
