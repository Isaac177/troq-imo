use serde_json::{json, Value};

use super::context::{listing_scope, owner_id, property_scope};
use super::listing_guard::{failure, guard, with_region};
use super::listing_input::body;
use super::{text, ToolContext, ToolOutcome};
use crate::{category_queries, queries};

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

async fn property_words(ctx: &ToolContext<'_>, arguments: &Value) -> Result<(), String> {
    let pool = ctx.kernel.db.pool();
    let chain = vec!["cat-travel-stays".to_string(), "cat-real-estate".to_string()];
    let profile = category_queries::profile(pool, &chain).await.map_err(failure)?;
    let minimum = profile.min_description_words;
    for field in ["descriptionEn", "descriptionFr"] {
        let text = arguments.get(field).and_then(Value::as_str).unwrap_or_default();
        if !text.trim().is_empty() && text.split_whitespace().count() < minimum {
            return Err(format!("AGENT_DESCRIPTION_TOO_SHORT:{field}"));
        }
    }
    Ok(())
}

pub async fn create_property(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let name = text(arguments, "nameEn").or_else(|| text(arguments, "nameFr")).ok_or_else(invalid)?;
    property_words(ctx, arguments).await?;
    let mut merged = arguments.as_object().cloned().ok_or_else(invalid)?;
    merged.remove("evidence");
    merged.insert("ownerId".to_string(), json!(owner_id(ctx)));
    merged.insert("timezone".to_string(), json!(ctx.actor.city.timezone()));
    merged.insert("nameEn".to_string(), json!(text(arguments, "nameEn").unwrap_or_else(|| name.clone())));
    merged.insert("nameFr".to_string(), json!(text(arguments, "nameFr").unwrap_or_else(|| name.clone())));
    merged.insert("idempotencyKey".to_string(), json!(format!("{}-property-{}", ctx.task.id, name)));
    let input: domain::properties::CreatePropertyInput = serde_json::from_value(Value::Object(merged)).map_err(|_| invalid())?;
    let property = domain::properties::property_service::create(ctx.kernel.db.pool(), ctx.actor, input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "propertyId": property.id, "status": property.status }), "property", &property.id))
}

pub async fn create_listing(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let category_id = text(arguments, "categoryId").ok_or_else(invalid)?;
    let standalone = arguments.get("standalone").and_then(Value::as_bool).unwrap_or(false);
    let property_id = if standalone { None } else { property_scope(ctx, arguments) };
    let items = guard(ctx, arguments, &category_id).await?;
    let arguments = &with_region(ctx, arguments).await?;
    let mut extra = json!({ "sourceLocale": ctx.task.locale });
    if let Some(property_id) = property_id {
        extra["propertyId"] = json!(property_id);
    }
    let input: domain::announcements::CreateOfferInput =
        serde_json::from_value(body(arguments, extra)?).map_err(|_| invalid())?;
    let offer = domain::announcements::create_offer(ctx.kernel, ctx.actor, owner_id(ctx), input).await.map_err(failure)?;
    let pool = ctx.kernel.db.pool();
    queries::save_evidence(pool, ctx.task, "offer", &offer.id, &items).await.map_err(failure)?;
    crate::observation_queries::set_task_category(pool, &ctx.task.id, &category_id).await.map_err(failure)?;
    Ok(ToolOutcome::record(
        json!({ "listingId": offer.id, "status": offer.status, "version": offer.version }),
        "offer",
        &offer.id,
    ))
}

pub async fn update_listing(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let listing_id = listing_scope(ctx, arguments).ok_or_else(invalid)?;
    let current = domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &listing_id).await.map_err(failure)?;
    let category_id = text(arguments, "categoryId").or_else(|| current.category_id.clone()).ok_or_else(invalid)?;
    let items = guard(ctx, arguments, &category_id).await?;
    let arguments = &with_region(ctx, arguments).await?;
    let input: domain::announcements::UpdateOfferInput =
        serde_json::from_value(body(arguments, json!({ "expectedVersion": current.version }))?).map_err(|_| invalid())?;
    let live = current.status == "LIVE";
    let offer = domain::announcements::update_offer(ctx.kernel, ctx.actor, owner_id(ctx), &listing_id, input).await.map_err(failure)?;
    queries::save_evidence(ctx.kernel.db.pool(), ctx.task, "offer", &offer.id, &items).await.map_err(failure)?;
    Ok(ToolOutcome::record(
        json!({
            "listingId": offer.id,
            "status": offer.status,
            "version": offer.version,
            "revisionId": offer.pending_revision_id,
            "waitingForReview": live,
        }),
        "offer",
        &offer.id,
    ))
}

pub async fn submit_listing(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    if !ctx.task.allow_submit {
        return Err("AGENT_SUBMIT_NOT_ALLOWED".to_string());
    }
    let listing_id = listing_scope(ctx, arguments).ok_or_else(invalid)?;
    if queries::unconfirmed_count(ctx.kernel.db.pool(), "offer", &listing_id).await.map_err(failure)? > 0 {
        return Err("AGENT_CONFIRMATION_REQUIRED".to_string());
    }
    let current = domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &listing_id).await.map_err(failure)?;
    let input = domain::announcements::OfferActionInput { expected_version: current.version };
    let result = domain::announcements::submit_offer(ctx.kernel, ctx.actor, owner_id(ctx), &listing_id, input).await.map_err(failure)?;
    Ok(ToolOutcome::record(json!({ "listingId": result.id, "status": result.status }), "offer", &listing_id))
}
