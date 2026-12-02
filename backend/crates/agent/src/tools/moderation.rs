use serde_json::{json, Value};

use super::context::{listing_scope, owner_id};
use super::{ToolContext, ToolOutcome};

pub async fn feedback(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let id = listing_scope(ctx, arguments).ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
    let offer = domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &id).await.map_err(|error| error.code().as_str().to_string())?;
    Ok(ToolOutcome::record(
        json!({
            "listingId": offer.id,
            "status": offer.status,
            "reasonCode": offer.moderation_reason_code,
            "guidance": offer.moderation_guidance,
            "version": offer.version,
        }),
        "offer",
        &offer.id,
    ))
}
