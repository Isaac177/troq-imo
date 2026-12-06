use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::Result;
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::permissions::names::PLANS_MANAGE;
use serde_json::json;

use super::queries;
use super::types::{PublicRateView, SetRateInput};
use super::validators;

pub async fn public_current(kernel: &Kernel) -> Result<Vec<PublicRateView>> {
    Ok(queries::current(kernel.db.pool(), None).await?.into_iter().map(PublicRateView::from).collect())
}

pub async fn set(kernel: &Kernel, actor: &Actor, currency: &str, input: SetRateInput) -> Result<PublicRateView> {
    actor.ensure_writable()?;
    actor.require_platform(PLANS_MANAGE)?;
    let currency = validators::currency(currency)?;
    let rate_scaled = validators::rate(input.cdf_per_unit)?;
    let id = new_id("currency-rate");
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    queries::replace(&mut tx, &id, &currency, rate_scaled, actor.user_id().as_str()).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "currency_rate.set",
        resource_type: "currency_rate",
        resource_id: &id,
        reason: None,
        change: json!({ "currency": currency, "cdfPerUnit": input.cdf_per_unit }),
    })
    .await?;
    tx.commit().await?;
    let current = queries::current(pool, Some(&currency)).await?.into_iter().next();
    Ok(current.map(PublicRateView::from).unwrap_or(PublicRateView { currency, cdf_per_unit: input.cdf_per_unit, effective_from: chrono::Utc::now() }))
}
