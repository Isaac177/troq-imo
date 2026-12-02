use base64::Engine;
use domain::properties::media::{access, service, types::AddMediaInput};
use kernel::storage::{key_in_scopes, Scope, Visibility};
use serde_json::{json, Value};

use super::context::{listing_scope, owner_id, property_scope};
use super::{text, ToolContext, ToolOutcome};
use crate::queries;
use crate::types::AttachmentRow;

fn failure(error: kernel::Error) -> String {
    error.code().as_str().to_string()
}

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

async fn alt_texts(ctx: &ToolContext<'_>, attachment: &AttachmentRow) -> (String, String) {
    let observation = queries::observation_for(ctx.kernel.db.pool(), &ctx.task.id, &attachment.id).await.ok().flatten();
    let pick = |key: &str| observation.as_ref().and_then(|value| value.get(key)).and_then(Value::as_str).unwrap_or_default().chars().take(200).collect::<String>();
    (pick("alt_en"), pick("alt_fr"))
}

async fn content(ctx: &ToolContext<'_>, attachment: &AttachmentRow) -> Result<String, String> {
    if !key_in_scopes(&attachment.storage_key, &[Scope::for_city(ctx.actor.city)]) {
        return Err("AGENT_ATTACHMENT_INVALID".to_string());
    }
    let bytes = ctx.kernel.storage.get_bytes(Visibility::Private, &attachment.storage_key).await.map_err(|_| "AGENT_ATTACHMENT_INVALID".to_string())?;
    Ok(base64::engine::general_purpose::STANDARD.encode(&bytes))
}

pub async fn attach_photos(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let target = text(arguments, "target").ok_or_else(invalid)?;
    if text(arguments, "source").as_deref() == Some("property") {
        if target != "listing" {
            return Err(invalid());
        }
        return super::attach_property::reuse_property_photos(ctx, arguments).await;
    }
    let pool = ctx.kernel.db.pool();
    let attachments = queries::attachment_rows(pool, &ctx.task.id).await.map_err(failure)?;
    if attachments.is_empty() {
        return Ok(ToolOutcome::data(json!({ "attached": 0, "note": "The owner sent no photo with this request." })));
    }
    let (record_type, record_id) = match target.as_str() {
        "property" => ("property", property_scope(ctx, arguments).ok_or_else(invalid)?),
        "listing" => ("offer", listing_scope(ctx, arguments).ok_or_else(invalid)?),
        _ => return Err(invalid()),
    };
    let scope = if record_type == "property" { Some(access::scoped(pool, ctx.actor, &record_id, true, false).await.map_err(failure)?) } else { None };
    let mut attached = 0;
    let mut skipped = 0;
    for attachment in &attachments {
        if attachment.attached_type.as_deref() == Some(record_type) && attachment.attached_id.as_deref() == Some(record_id.as_str()) {
            skipped += 1;
            continue;
        }
        let (alt_en, alt_fr) = alt_texts(ctx, attachment).await;
        let content_base64 = content(ctx, attachment).await?;
        if let Some(scope) = &scope {
            let input = AddMediaInput {
                client_key: format!("{}-{}", ctx.task.id, attachment.id),
                file_name: attachment.file_name.clone(),
                mime_type: attachment.mime_type.clone(),
                content_base64,
                alt_en,
                alt_fr,
            };
            service::add(pool, &ctx.kernel.storage, ctx.actor, scope.target(), input).await.map_err(failure)?;
        } else {
            let input = domain::announcements::AddOfferMediaInput { file_name: attachment.file_name.clone(), mime_type: attachment.mime_type.clone(), content_base64, alt_en, alt_fr };
            domain::announcements::add_offer_media(ctx.kernel, ctx.actor, owner_id(ctx), &record_id, input).await.map_err(failure)?;
        }
        queries::mark_attached(pool, &attachment.id, record_type, &record_id).await.map_err(failure)?;
        attached += 1;
    }
    Ok(ToolOutcome::record(json!({ "attached": attached, "alreadyAttached": skipped }), record_type, &record_id))
}
