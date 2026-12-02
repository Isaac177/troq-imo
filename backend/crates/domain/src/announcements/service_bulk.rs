use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_MODERATE;
use serde_json::json;

use super::bulk_types::{BulkDecisionInput, BulkDecisionItem, BulkDecisionResult};
use super::category_scope::ModerationScope;
use super::messages::OFFER_INVALID_FIELD;
use super::service_admin::decide;
use super::types::OfferDecisionInput;
use super::validators;

pub const BULK_LIMIT: usize = 200;

pub async fn bulk_decide(kernel: &Kernel, actor: &Actor, input: BulkDecisionInput) -> Result<BulkDecisionResult> {
    if ModerationScope::of(actor, OFFERS_MODERATE).is_empty() {
        return Err(Error::permission_missing(OFFERS_MODERATE));
    }
    actor.ensure_writable()?;
    if input.offers.is_empty() || input.offers.len() > BULK_LIMIT {
        return Err(Error::bad_request(OFFER_INVALID_FIELD).with_params(json!({ "field": "offers", "max": BULK_LIMIT })));
    }
    let decision = validators::decision(&input.decision)?;
    validators::reason_code(decision, input.reason_code.as_deref())?;
    validators::guidance(input.guidance.clone())?;

    let mut seen: Vec<String> = Vec::with_capacity(input.offers.len());
    let mut items = Vec::with_capacity(input.offers.len());
    for target in input.offers {
        if seen.contains(&target.id) {
            continue;
        }
        seen.push(target.id.clone());
        let single = OfferDecisionInput {
            decision: input.decision.clone(),
            reason_code: input.reason_code.clone(),
            guidance: input.guidance.clone(),
            expected_version: target.expected_version,
        };
        items.push(match decide(kernel, actor, &target.id, single).await {
            Ok(view) => BulkDecisionItem { id: target.id, ok: true, status: Some(view.status), version: Some(view.version), error_code: None },
            Err(error) => BulkDecisionItem { id: target.id, ok: false, status: None, version: None, error_code: Some(error.code().as_str().to_string()) },
        });
    }
    let succeeded = items.iter().filter(|item| item.ok).count() as i64;
    let requested = items.len() as i64;
    Ok(BulkDecisionResult { requested, succeeded, failed: requested - succeeded, items })
}
