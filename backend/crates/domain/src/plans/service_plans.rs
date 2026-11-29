use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{PLANS_MANAGE, PLANS_READ};
use serde_json::json;

use super::messages::{
    PLAN_CODE_TAKEN, PLAN_FREE_IMMUTABLE, PLAN_NOT_FOUND, PLAN_OWNER_NOT_ACTIVE, PLAN_OWNER_NOT_FOUND, PLAN_VERSION_CONFLICT,
};
use super::query;
use super::types::{CreateSubscriptionPlanInput, PlanQuery, SubscriptionPlanView, UpdateSubscriptionPlanInput, ACTIVE};
use super::validators;

const CODE_INDEX: &str = "plans_code_key";

pub async fn catalog(kernel: &Kernel, actor: &Actor, owner_id: &str, page: PageRequest) -> Result<Page<SubscriptionPlanView>> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(PLAN_OWNER_NOT_FOUND));
    }
    actor.require_scoped(PLANS_READ, Some(owner_id), None)?;
    let pool = kernel.db.pool();
    let (status, city) = query::owner_state(pool, owner_id).await?.ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    actor.ensure_city(kernel::City::from_code(&city)?)?;
    if status != "ACTIVE" {
        return Err(Error::conflict(PLAN_OWNER_NOT_ACTIVE));
    }
    let page = page.validated()?;
    let (rows, total) = query::list(pool, Some(ACTIVE), page).await?;
    Ok(Page::new(rows.into_iter().map(SubscriptionPlanView::from).collect(), total, page))
}

pub async fn admin_list(kernel: &Kernel, actor: &Actor, query_input: PlanQuery, page: PageRequest) -> Result<Page<SubscriptionPlanView>> {
    actor.require_platform(PLANS_MANAGE)?;
    let status = query_input.status.as_deref().map(validators::plan_status).transpose()?;
    let page = page.validated()?;
    let (rows, total) = query::list(kernel.db.pool(), status, page).await?;
    Ok(Page::new(rows.into_iter().map(SubscriptionPlanView::from).collect(), total, page))
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: CreateSubscriptionPlanInput) -> Result<SubscriptionPlanView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let code = validators::code(&input.code)?;
    let name_en = validators::name("nameEn", &input.name_en)?;
    let name_fr = validators::name("nameFr", &input.name_fr)?;
    let limit = validators::limit(input.active_offer_limit)?;
    let price = validators::price(input.price_cdf)?;
    let period = validators::period(input.period_days)?;
    let position = validators::position(input.position.unwrap_or(100))?;
    let id = new_id("plan");
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let inserted = sqlx::query(
        "INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days, is_free, position) VALUES ($1, $2, $3, $4, $5, $6, $7, false, $8)",
    )
    .bind(&id)
    .bind(&code)
    .bind(&name_en)
    .bind(&name_fr)
    .bind(limit)
    .bind(price)
    .bind(period)
    .bind(position)
    .execute(&mut *tx)
    .await;
    if let Err(error) = inserted {
        if matches!(&error, sqlx::Error::Database(database) if database.code().as_deref() == Some("23505") && database.constraint() == Some(CODE_INDEX)) {
            return Err(Error::conflict(PLAN_CODE_TAKEN));
        }
        return Err(error.into());
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "plan.create",
        resource_type: "plan",
        resource_id: &id,
        reason: None,
        change: json!({ "code": code, "activeOfferLimit": limit, "priceCdf": price, "periodDays": period }),
    })
    .await?;
    tx.commit().await?;
    let row = query::find(pool, &id).await?.ok_or_else(|| Error::not_found(PLAN_NOT_FOUND))?;
    Ok(row.into())
}

pub async fn update(kernel: &Kernel, actor: &Actor, plan_id: &str, input: UpdateSubscriptionPlanInput) -> Result<SubscriptionPlanView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let name_en = input.name_en.as_deref().map(|value| validators::name("nameEn", value)).transpose()?;
    let name_fr = input.name_fr.as_deref().map(|value| validators::name("nameFr", value)).transpose()?;
    let limit = input.active_offer_limit.map(validators::limit).transpose()?;
    let price = input.price_cdf.map(validators::price).transpose()?;
    let period = input.period_days.map(validators::period).transpose()?;
    let position = input.position.map(validators::position).transpose()?;
    let status = input.status.as_deref().map(validators::plan_status).transpose()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let plan = query::lock(&mut tx, plan_id).await?.ok_or_else(|| Error::not_found(PLAN_NOT_FOUND))?;
    if plan.version != input.expected_version {
        return Err(Error::conflict(PLAN_VERSION_CONFLICT));
    }
    if plan.is_free && (price.is_some() || period.is_some() || status.is_some()) {
        return Err(Error::conflict(PLAN_FREE_IMMUTABLE));
    }
    sqlx::query(
        r#"UPDATE plans SET name_en = COALESCE($2, name_en), name_fr = COALESCE($3, name_fr),
           active_offer_limit = COALESCE($4, active_offer_limit), price_cdf = COALESCE($5, price_cdf),
           period_days = COALESCE($6, period_days), position = COALESCE($7, position), status = COALESCE($8, status),
           version = version + 1, updated_at = now() WHERE id = $1"#,
    )
    .bind(plan_id)
    .bind(name_en.as_deref())
    .bind(name_fr.as_deref())
    .bind(limit)
    .bind(price)
    .bind(period)
    .bind(position)
    .bind(status)
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "plan.update",
        resource_type: "plan",
        resource_id: plan_id,
        reason: None,
        change: json!({ "fromVersion": plan.version, "activeOfferLimit": limit, "priceCdf": price, "periodDays": period, "status": status }),
    })
    .await?;
    tx.commit().await?;
    let row = query::find(pool, plan_id).await?.ok_or_else(|| Error::not_found(PLAN_NOT_FOUND))?;
    Ok(row.into())
}
