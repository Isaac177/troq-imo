use domain::catalog::load_effective;
use serde_json::Value;

use super::description_length;
use super::listing_input::fact_values;
use super::ToolContext;
use crate::evidence::{self, CheckedEvidence, EvidenceError};
use crate::{category_queries, fact_specs, observation_queries, queries};

pub fn failure(error: kernel::Error) -> String {
    match error.params() {
        Some(params) => format!("{}:{}", error.code().as_str(), params),
        None => error.code().as_str().to_string(),
    }
}

fn evidence_failure(error: EvidenceError) -> String {
    match &error {
        EvidenceError::Required(fields) => format!("{}:{}", error.code(), fields.join(",")),
        EvidenceError::Invalid(field) | EvidenceError::SourceNotAllowed(field) | EvidenceError::Ungrounded(field) => {
            format!("{}:{}", error.code(), field)
        }
    }
}

pub async fn guard(ctx: &ToolContext<'_>, arguments: &Value, category_id: &str) -> Result<Vec<CheckedEvidence>, String> {
    let pool = ctx.kernel.db.pool();
    let schema = load_effective(pool, category_id, ctx.actor.city).await.map_err(failure)?;
    schema.ensure_leaf().map_err(failure)?;
    let mut chain = schema.category.ancestor_ids.clone();
    if !chain.iter().any(|id| id == category_id) {
        chain.push(category_id.to_string());
    }
    let profile = category_queries::profile(pool, &chain).await.map_err(failure)?;
    description_length::check(arguments, profile.min_description_words)?;
    let photo_rows = category_queries::photo_rows(pool, &chain).await.map_err(failure)?;
    let specs = fact_specs::from_schema(&schema, &photo_rows);
    let owner_text = queries::owner_text(pool, ctx.task).await.map_err(failure)?;
    let known = queries::known_media(pool, &ctx.task.id).await.map_err(failure)?;
    let observed = observation_queries::photo_observations(pool, &ctx.task.id).await.map_err(failure)?;
    let claims = arguments.get("evidence").cloned().unwrap_or(Value::Null);
    evidence::check(&specs, &fact_values(arguments), &claims, &owner_text, &known, &observed).map_err(evidence_failure)
}

pub async fn with_region(ctx: &ToolContext<'_>, arguments: &Value) -> Result<Value, String> {
    let mut resolved = arguments.clone();
    let known = resolved.get("regionId").is_some_and(|value| value.as_str().is_some_and(|id| !id.is_empty()));
    if known {
        return Ok(resolved);
    }
    let Some(name) = resolved.get("regionName").and_then(Value::as_str).map(str::to_string) else {
        return Ok(resolved);
    };
    let found = crate::region_queries::resolve(ctx.kernel.db.pool(), ctx.actor.city.code(), &name).await.map_err(failure)?;
    if let (Some(id), Some(map)) = (found, resolved.as_object_mut()) {
        map.insert("regionId".to_string(), Value::String(id));
    }
    Ok(resolved)
}
