use serde_json::{json, Value};

use super::context::{offer_scope, owner_id, property_scope};
use super::{text, ToolContext, ToolOutcome};

fn failure(error: kernel::Error) -> String {
    error.code().as_str().to_string()
}

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

fn with_defaults(arguments: &Value, extra: Value) -> Result<Value, String> {
    let mut merged = arguments.as_object().cloned().ok_or_else(invalid)?;
    for (key, value) in extra.as_object().cloned().unwrap_or_default() {
        merged.insert(key, value);
    }
    Ok(Value::Object(merged))
}

pub async fn create_property(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let name = text(arguments, "nameEn").or_else(|| text(arguments, "nameFr")).ok_or_else(invalid)?;
    let body = with_defaults(arguments, json!({
        "ownerId": owner_id(ctx),
        "timezone": ctx.actor.city.timezone(),
        "nameEn": text(arguments, "nameEn").unwrap_or_else(|| name.clone()),
        "nameFr": text(arguments, "nameFr").unwrap_or_else(|| name.clone()),
        "idempotencyKey": format!("{}-property-{}", ctx.task.id, name),
    }))?;
    let input: domain::properties::CreatePropertyInput = serde_json::from_value(body).map_err(|_| invalid())?;
    let property = domain::properties::property_service::create(ctx.kernel.db.pool(), ctx.actor, input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "propertyId": property.id, "status": property.status }), "property", &property.id))
}

pub async fn create_post(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let property_id = property_scope(ctx, arguments).ok_or_else(invalid)?;
    let body = with_defaults(arguments, json!({ "propertyId": property_id }))?;
    let input: domain::announcements::CreateOfferInput = serde_json::from_value(body).map_err(|_| invalid())?;
    let offer = domain::announcements::create_offer(ctx.kernel, ctx.actor, owner_id(ctx), input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "offerId": offer.id, "status": offer.status, "version": offer.version }), "offer", &offer.id))
}

pub async fn update_post(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let offer_id = offer_scope(ctx, arguments).ok_or_else(invalid)?;
    let current = domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id).await.map_err(failure)?;
    let body = with_defaults(arguments, json!({ "expectedVersion": current.version }))?;
    let input: domain::announcements::UpdateOfferInput = serde_json::from_value(body).map_err(|_| invalid())?;
    let offer = domain::announcements::update_offer(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id, input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "offerId": offer.id, "status": offer.status, "version": offer.version }), "offer", &offer.id))
}

pub async fn submit_post(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    if !ctx.task.allow_submit {
        return Err("AGENT_SUBMIT_NOT_ALLOWED".to_string());
    }
    let offer_id = offer_scope(ctx, arguments).ok_or_else(invalid)?;
    let current = domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id).await.map_err(failure)?;
    let input = domain::announcements::OfferActionInput { expected_version: current.version };
    let result = domain::announcements::submit_offer(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id, input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "offerId": result.id, "status": result.status }), "offer", &offer_id))
}
