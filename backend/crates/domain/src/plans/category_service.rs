use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{PLANS_MANAGE, PLANS_READ};
use serde_json::json;
use sqlx::PgConnection;

use crate::catalog::messages::CATEGORY_NOT_FOUND;

use super::category_query;
use super::category_types::{
    CategoryLimitsSaved, CategoryUsageItem, CategoryUsageView, PlanCategoryLimitView, SetCategoryLimitsInput,
};
use super::category_validators;
use super::category_weights::{covers, weight_of, weighted_within, LimitRule, Violation, DEFAULT_WEIGHT, evaluate, to_units};
use super::messages::{
    PLAN_CATEGORY_LIMIT_REACHED, PLAN_NOT_FOUND, PLAN_OWNER_NOT_ACTIVE, PLAN_OWNER_NOT_FOUND, PLAN_QUOTA_REACHED, PLAN_VERSION_CONFLICT,
};
use super::query;

pub async fn admin_list(kernel: &Kernel, actor: &Actor, plan_id: &str, page: PageRequest) -> Result<Page<PlanCategoryLimitView>> {
    actor.require_platform(PLANS_MANAGE)?;
    let page = page.validated()?;
    let pool = kernel.db.pool();
    query::find(pool, plan_id).await?.ok_or_else(|| Error::not_found(PLAN_NOT_FOUND))?;
    let (rows, total) = category_query::list(pool, plan_id, page).await?;
    Ok(Page::new(rows.into_iter().map(PlanCategoryLimitView::from).collect(), total, page))
}

pub async fn admin_replace(kernel: &Kernel, actor: &Actor, plan_id: &str, input: SetCategoryLimitsInput) -> Result<CategoryLimitsSaved> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let items = category_validators::items(&input.items)?;
    let mut tx = kernel.db.pool().begin().await?;
    let plan = query::lock(&mut tx, plan_id).await?.ok_or_else(|| Error::not_found(PLAN_NOT_FOUND))?;
    if plan.version != input.expected_version {
        return Err(Error::conflict(PLAN_VERSION_CONFLICT));
    }
    let ids: Vec<String> = items.iter().map(|(id, _, _)| id.clone()).collect();
    let found = category_query::existing_categories(&mut tx, &ids).await?;
    if let Some(missing) = ids.iter().find(|id| !found.contains(id)) {
        return Err(Error::not_found(CATEGORY_NOT_FOUND).with_params(json!({ "categoryId": missing })));
    }
    category_query::replace(&mut tx, plan_id, &items).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "plan.category_limits",
        resource_type: "plan",
        resource_id: plan_id,
        reason: None,
        change: json!({ "fromVersion": plan.version, "count": items.len() }),
    })
    .await?;
    tx.commit().await?;
    Ok(CategoryLimitsSaved { plan_id: plan_id.to_string(), version: plan.version + 1, count: items.len() as i64 })
}

pub async fn check_activation(conn: &mut PgConnection, owner_id: &str, listing_id: Option<&str>) -> Result<()> {
    query::lock_owner(conn, owner_id).await?.ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    let plan = query::effective(conn, owner_id).await?.ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    let rules = category_query::rules(conn, &plan.plan.id).await?;
    let active = category_query::active_paths(conn, owner_id, listing_id).await?;
    let category = match listing_id {
        Some(id) => category_query::listing_category(conn, id).await?,
        None => None,
    };
    let new_path = category.as_ref().map(|(_, path)| path.as_str());
    let category_id = category.as_ref().map(|(id, _)| id.as_str());
    let limit = i64::from(plan.plan.active_offer_limit);
    match evaluate(&rules, &active, new_path, limit) {
        None => Ok(()),
        Some(Violation::Category { category_id, limit, used, weight }) => {
            Err(Error::conflict(PLAN_CATEGORY_LIMIT_REACHED).with_params(json!({
                "categoryId": category_id,
                "limit": limit,
                "used": to_units(used),
                "weight": to_units(weight),
                "plan": plan.plan.code,
            })))
        }
        Some(Violation::Total { used, weight }) => Err(Error::conflict(PLAN_QUOTA_REACHED).with_params(json!({
            "categoryId": category_id,
            "limit": limit,
            "used": to_units(used),
            "weight": to_units(weight),
            "plan": plan.plan.code,
        }))),
    }
}

pub async fn usage_view(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<CategoryUsageView> {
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
    let mut conn = pool.acquire().await?;
    let plan = query::effective(&mut conn, owner_id).await?.ok_or_else(|| Error::not_found(PLAN_OWNER_NOT_FOUND))?;
    let limits = category_query::list_all(pool, &plan.plan.id).await?;
    let rules: Vec<LimitRule> = limits.iter().cloned().map(category_query::rule_of).collect();
    let usage = category_query::active_by_category(&mut conn, owner_id).await?;
    let active = category_query::active_paths(&mut conn, owner_id, None).await?;
    drop(conn);
    let mut items: Vec<CategoryUsageItem> = limits
        .into_iter()
        .map(|row| {
            let listings = usage.iter().filter(|u| covers(&row.path, &u.path)).map(|u| u.listings).sum();
            let used = weighted_within(&rules, &active, &row.path);
            CategoryUsageItem {
                category_id: row.category_id,
                category_path: row.path,
                name_en: row.name_en,
                name_fr: row.name_fr,
                weight: to_units(i64::from(row.weight_hundredths)),
                active_limit: row.active_limit,
                listings,
                used: to_units(used),
            }
        })
        .collect();
    for row in usage.iter().filter(|u| !rules.iter().any(|rule| covers(&rule.path, &u.path))) {
        items.push(CategoryUsageItem {
            category_id: row.category_id.clone(),
            category_path: row.path.clone(),
            name_en: row.name_en.clone(),
            name_fr: row.name_fr.clone(),
            weight: to_units(weight_of(&rules, Some(&row.path))),
            active_limit: None,
            listings: row.listings,
            used: to_units(row.listings * DEFAULT_WEIGHT),
        });
    }
    items.sort_by(|a, b| a.category_path.cmp(&b.category_path));
    let used = super::category_weights::weighted_total(&rules, &active);
    Ok(CategoryUsageView { plan_code: plan.plan.code, limit: plan.plan.active_offer_limit, used: to_units(used), items })
}
