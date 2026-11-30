use serde_json::{json, Value};

use super::context::{offer_scope, owner_id, property_scope};
use super::description_length;
use super::{text, ToolContext, ToolOutcome};
use crate::evidence::{self, CheckedEvidence, EvidenceError};
use crate::queries;

fn failure(error: kernel::Error) -> String {
    match error.params() {
        Some(params) => format!("{}:{}", error.code().as_str(), params),
        None => error.code().as_str().to_string(),
    }
}

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

async fn checked_evidence(
    ctx: &ToolContext<'_>,
    arguments: &Value,
) -> Result<Vec<CheckedEvidence>, String> {
    let pool = ctx.kernel.db.pool();
    let owner_text = queries::owner_text(pool, ctx.task).await.map_err(failure)?;
    let known = queries::known_media(pool, &ctx.task.id)
        .await
        .map_err(failure)?;
    let claims = arguments.get("evidence").cloned().unwrap_or(Value::Null);
    evidence::check(arguments, &claims, &owner_text, &known).map_err(|error| match &error {
        EvidenceError::Required(fields) => format!("{}:{}", error.code(), fields.join(",")),
        EvidenceError::Invalid(field)
        | EvidenceError::SourceNotAllowed(field)
        | EvidenceError::Ungrounded(field) => format!("{}:{}", error.code(), field),
    })
}

async fn save_evidence(
    ctx: &ToolContext<'_>,
    record_type: &str,
    record_id: &str,
    items: &[CheckedEvidence],
) -> Result<(), String> {
    queries::save_evidence(
        ctx.kernel.db.pool(),
        ctx.task,
        record_type,
        record_id,
        items,
    )
    .await
    .map_err(failure)
}

fn with_defaults(arguments: &Value, extra: Value) -> Result<Value, String> {
    let mut merged = arguments.as_object().cloned().ok_or_else(invalid)?;
    merged.remove("evidence");
    for (key, value) in extra.as_object().cloned().unwrap_or_default() {
        merged.insert(key, value);
    }
    Ok(Value::Object(merged))
}

pub async fn create_property(
    ctx: &ToolContext<'_>,
    arguments: &Value,
) -> Result<ToolOutcome, String> {
    let name = text(arguments, "nameEn")
        .or_else(|| text(arguments, "nameFr"))
        .ok_or_else(invalid)?;
    description_length::check(arguments)?;
    let body = with_defaults(
        arguments,
        json!({
            "ownerId": owner_id(ctx),
            "timezone": ctx.actor.city.timezone(),
            "nameEn": text(arguments, "nameEn").unwrap_or_else(|| name.clone()),
            "nameFr": text(arguments, "nameFr").unwrap_or_else(|| name.clone()),
            "idempotencyKey": format!("{}-property-{}", ctx.task.id, name),
        }),
    )?;
    let items = checked_evidence(ctx, arguments).await?;
    let input: domain::properties::CreatePropertyInput =
        serde_json::from_value(body).map_err(|_| invalid())?;
    let property =
        domain::properties::property_service::create(ctx.kernel.db.pool(), ctx.actor, input)
            .await
            .map_err(failure)?;
    save_evidence(ctx, "property", &property.id, &items).await?;
    Ok(ToolOutcome::record(
        json!({ "propertyId": property.id, "status": property.status }),
        "property",
        &property.id,
    ))
}

pub async fn create_post(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    description_length::check(arguments)?;
    let standalone = arguments
        .get("standalone")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let property_id = if standalone {
        None
    } else {
        property_scope(ctx, arguments)
    };
    let body = match property_id {
        Some(property_id) => with_defaults(arguments, json!({ "propertyId": property_id }))?,
        None => with_defaults(arguments, json!({}))?,
    };
    let items = checked_evidence(ctx, arguments).await?;
    let input: domain::announcements::CreateOfferInput =
        serde_json::from_value(body).map_err(|_| invalid())?;
    let offer = domain::announcements::create_offer(ctx.kernel, ctx.actor, owner_id(ctx), input)
        .await
        .map_err(failure)?;
    let mut items = items;
    items.extend(super::inherited::inherited_evidence(&offer, &items));
    save_evidence(ctx, "offer", &offer.id, &items).await?;
    Ok(ToolOutcome::record(
        json!({ "offerId": offer.id, "status": offer.status, "version": offer.version }),
        "offer",
        &offer.id,
    ))
}

pub async fn update_post(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let offer_id = offer_scope(ctx, arguments).ok_or_else(invalid)?;
    description_length::check(arguments)?;
    let current =
        domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id)
            .await
            .map_err(failure)?;
    let body = with_defaults(arguments, json!({ "expectedVersion": current.version }))?;
    let items = checked_evidence(ctx, arguments).await?;
    let input: domain::announcements::UpdateOfferInput =
        serde_json::from_value(body).map_err(|_| invalid())?;
    let live = current.status == "LIVE";
    let offer =
        domain::announcements::update_offer(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id, input)
            .await
            .map_err(failure)?;
    save_evidence(ctx, "offer", &offer.id, &items).await?;
    Ok(ToolOutcome::record(
        json!({
            "offerId": offer.id,
            "status": offer.status,
            "version": offer.version,
            "revisionId": offer.pending_revision_id,
            "waitingForReview": live,
        }),
        "offer",
        &offer.id,
    ))
}

pub async fn submit_post(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    if !ctx.task.allow_submit {
        return Err("AGENT_SUBMIT_NOT_ALLOWED".to_string());
    }
    let offer_id = offer_scope(ctx, arguments).ok_or_else(invalid)?;
    if queries::unconfirmed_count(ctx.kernel.db.pool(), "offer", &offer_id)
        .await
        .map_err(failure)?
        > 0
    {
        return Err("AGENT_CONFIRMATION_REQUIRED".to_string());
    }
    let current =
        domain::announcements::offer_detail(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id)
            .await
            .map_err(failure)?;
    let input = domain::announcements::OfferActionInput {
        expected_version: current.version,
    };
    let result =
        domain::announcements::submit_offer(ctx.kernel, ctx.actor, owner_id(ctx), &offer_id, input)
            .await
            .map_err(failure)?;
    Ok(ToolOutcome::record(
        json!({ "offerId": result.id, "status": result.status }),
        "offer",
        &offer_id,
    ))
}
