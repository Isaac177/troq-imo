use kernel::auth::Actor;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_READ;
use serde::Serialize;

use super::readiness;
use super::service_scope::owned_offer;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OfferReadiness {
    pub ready: bool,
    pub blocker: Option<String>,
}

pub async fn offer_readiness(kernel: &Kernel, actor: &Actor, owner_id: &str, offer_id: &str) -> Result<OfferReadiness> {
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let mut tx = kernel.db.pool().begin().await?;
    let outcome = readiness::ensure_offer_ready(&mut tx, &offer, actor.city).await;
    tx.rollback().await?;
    Ok(match outcome {
        Ok(()) => OfferReadiness { ready: true, blocker: None },
        Err(error) => OfferReadiness { ready: false, blocker: Some(error.code().as_str().to_string()) },
    })
}
