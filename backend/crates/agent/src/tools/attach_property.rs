use domain::announcements::AttachPropertyMediaInput;
use serde_json::{json, Value};

use super::context::{listing_scope, owner_id, property_scope};
use super::{ToolContext, ToolOutcome};

const MAX_REUSED: i64 = 12;

fn failure(error: kernel::Error) -> String {
    error.code().as_str().to_string()
}

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

pub async fn reuse_property_photos(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let offer_id = listing_scope(ctx, arguments).ok_or_else(invalid)?;
    let property_id = property_scope(ctx, arguments).ok_or_else(invalid)?;
    let photos = domain::properties::media::property_photo_sources(ctx.kernel.db.pool(), ctx.actor, &property_id, MAX_REUSED).await.map_err(failure)?;
    if photos.is_empty() {
        return Ok(ToolOutcome::data(json!({ "attached": 0, "note": "The property has no ready photo." })));
    }
    let input = AttachPropertyMediaInput { property_media_ids: photos.into_iter().map(|photo| photo.id).collect() };
    let attached = domain::announcements::attach_property_media(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id, input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "attached": attached.len(), "source": "property" }), "offer", &offer_id))
}
