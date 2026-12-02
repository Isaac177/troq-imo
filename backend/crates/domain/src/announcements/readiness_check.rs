use kernel::auth::Actor;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_READ;
use serde::Serialize;
use utoipa::ToSchema;

use super::listing_ready::missing_keys;
use super::readiness;
use super::service_scope::owned_offer;

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferReadiness {
    pub ready: bool,
    pub blocker: Option<String>,
    pub blocking_offer_id: Option<String>,
    pub blocking_offer_kind: Option<String>,
    pub blocking_offer_status: Option<String>,
    pub missing: Vec<String>,
}

fn param(params: Option<&serde_json::Value>, key: &str) -> Option<String> {
    params
        .and_then(|value| value.get(key))
        .and_then(|value| value.as_str())
        .map(str::to_string)
}

pub async fn offer_readiness(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
) -> Result<OfferReadiness> {
    let pool = kernel.db.pool();
    let offer = owned_offer(pool, actor, owner_id, offer_id, OFFERS_READ).await?;
    let mut tx = pool.begin().await?;
    let outcome = readiness::ensure_offer_ready(pool, &mut tx, &offer, actor.city).await;
    tx.rollback().await?;
    Ok(match outcome {
        Ok(_) => OfferReadiness {
            ready: true,
            blocker: None,
            blocking_offer_id: None,
            blocking_offer_kind: None,
            blocking_offer_status: None,
            missing: Vec::new(),
        },
        Err(error) => OfferReadiness {
            ready: false,
            blocker: Some(error.code().as_str().to_string()),
            blocking_offer_id: param(error.params(), "blockingOfferId"),
            blocking_offer_kind: param(error.params(), "blockingOfferKind"),
            blocking_offer_status: param(error.params(), "blockingOfferStatus"),
            missing: missing_keys(&error),
        },
    })
}
