use serde_json::Value;

use super::ToolContext;

pub fn owner_id<'a>(ctx: &'a ToolContext<'_>) -> &'a str {
    &ctx.task.owner_id
}

pub fn property_scope(ctx: &ToolContext<'_>, arguments: &Value) -> Option<String> {
    super::text(arguments, "propertyId").or_else(|| ctx.task.property_id.clone())
}

pub fn listing_scope(ctx: &ToolContext<'_>, arguments: &Value) -> Option<String> {
    super::text(arguments, "listingId").or_else(|| ctx.task.offer_id.clone())
}
