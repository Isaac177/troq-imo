use kernel::error::{Error, Result};
use sqlx::{PgConnection, PgPool};

use super::category_service;
use super::messages::{PLAN_OWNER_NOT_ACTIVE, PLAN_OWNER_NOT_FOUND};
use super::query;
use super::query_payment;
use super::types::{PlanPaymentView, PlanQuotaView};

pub async fn ensure_can_activate(conn: &mut PgConnection, owner_id: &str) -> Result<()> {
    category_service::check_activation(conn, owner_id, None).await
}

pub async fn ensure_can_activate_listing(conn: &mut PgConnection, owner_id: &str, listing_id: &str) -> Result<()> {
    category_service::check_activation(conn, owner_id, Some(listing_id)).await
}

pub async fn view(pool: &PgPool, owner_id: &str) -> Result<PlanQuotaView> {
    let (status, _) = query::owner_state(pool, owner_id).await?.ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    if status != "ACTIVE" {
        return Err(Error::conflict(PLAN_OWNER_NOT_ACTIVE));
    }
    let mut conn = pool.acquire().await?;
    let plan = query::effective(&mut conn, owner_id).await?.ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    let used = query::active_offer_count(&mut conn, owner_id).await?;
    drop(conn);
    let pending = query_payment::pending_for_owner(pool, owner_id).await?.map(PlanPaymentView::from);
    let limit = plan.plan.active_offer_limit;
    Ok(PlanQuotaView {
        limit,
        used,
        remaining: (i64::from(limit) - used).max(0),
        subscription_ends_at: plan.subscription_ends_at,
        pending_payment: pending,
        plan: plan.plan.into(),
    })
}
