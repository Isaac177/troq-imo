use kernel::auth::Actor;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_READ;
use serde::Serialize;
use utoipa::ToSchema;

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

pub async fn offer_readiness(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
) -> Result<OfferReadiness> {
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    let mut tx = kernel.db.pool().begin().await?;
    let outcome = readiness::ensure_offer_ready(&mut tx, &offer, actor.city).await;
    tx.rollback().await?;
    Ok(match outcome {
        Ok(()) => OfferReadiness {
            ready: true,
            blocker: None,
            blocking_offer_id: None,
            blocking_offer_kind: None,
            blocking_offer_status: None,
            missing: Vec::new(),
        },
        Err(error) => {
            let params = error.params();
            let text = |key: &str| {
                params
                    .and_then(|value| value.get(key))
                    .and_then(|value| value.as_str())
                    .map(str::to_string)
            };
            let missing = params
                .and_then(|value| value.get("missing"))
                .and_then(|value| value.as_array())
                .map(|items| items.iter().filter_map(|item| item.as_str().map(str::to_string)).collect())
                .unwrap_or_default();
            OfferReadiness {
                ready: false,
                blocker: Some(error.code().as_str().to_string()),
                blocking_offer_id: text("blockingOfferId"),
                blocking_offer_kind: text("blockingOfferKind"),
                blocking_offer_status: text("blockingOfferStatus"),
                missing,
            }
        }
    })
}
