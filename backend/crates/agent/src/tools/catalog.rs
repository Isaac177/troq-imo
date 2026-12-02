use domain::catalog::load_effective;
use serde_json::{json, Value};

use super::listing_guard::failure;
use super::{number, text, ToolContext, ToolOutcome};
use crate::{category_queries, option_queries};

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

pub async fn search_categories(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let query = text(arguments, "query").ok_or_else(invalid)?;
    let words = category_queries::search_words(&query);
    if words.is_empty() {
        return Err(invalid());
    }
    let pool = ctx.kernel.db.pool();
    let hits = category_queries::search_leaves(pool, ctx.actor.city.code(), &words, 8).await.map_err(failure)?;
    let ids: Vec<String> = hits.iter().map(|hit| hit.id.clone()).collect();
    let crumbs = category_queries::breadcrumbs(pool, &ids, &ctx.task.locale).await.map_err(failure)?;
    let items: Vec<Value> = hits
        .iter()
        .map(|hit| json!({ "categoryId": hit.id, "path": hit.path, "breadcrumb": crumbs.get(&hit.id).cloned().unwrap_or_default() }))
        .collect();
    Ok(ToolOutcome::data(json!({ "items": items, "note": "Pick the most specific category. Ask the owner when two categories fit." })))
}

pub async fn category_schema(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let category_id = text(arguments, "categoryId").ok_or_else(invalid)?;
    let pool = ctx.kernel.db.pool();
    let schema = load_effective(pool, &category_id, ctx.actor.city).await.map_err(failure)?;
    schema.ensure_leaf().map_err(failure)?;
    let locale = ctx.task.locale.as_str();
    let attributes: Vec<Value> = schema
        .attributes
        .iter()
        .map(|attribute| {
            let label = attribute.labels.get(locale).or_else(|| attribute.labels.get("en")).map(|item| item.label.clone());
            json!({
                "key": attribute.key,
                "label": label,
                "type": format!("{:?}", attribute.value_type),
                "required": format!("{:?}", attribute.required),
                "unit": attribute.unit,
                "optionSet": attribute.option_set,
                "dependsOn": attribute.depends_on_key,
                "min": attribute.min,
                "max": attribute.max,
                "maxLength": attribute.max_length,
                "fact": attribute.fact,
                "sensitive": attribute.sensitive,
                "hint": attribute.ai_hint,
            })
        })
        .collect();
    let rules = &schema.rules;
    let words = category_queries::profile(pool, &schema.category.ancestor_ids).await.map_err(failure)?.min_description_words;
    let prohibited = category_queries::prohibited_items(pool, &category_id, locale).await.map_err(failure)?;
    Ok(ToolOutcome::data(json!({
        "categoryId": category_id,
        "path": schema.category.path,
        "listingTypes": rules.listing_types,
        "priceModels": rules.price_models,
        "pricePeriods": rules.price_periods,
        "photosMin": rules.photos_min,
        "photosMax": rules.photos_max,
        "sellerTypes": rules.seller_types,
        "minDescriptionWords": words,
        "prohibitedItems": prohibited,
        "attributes": attributes,
    })))
}

pub async fn option_values(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let set_key = text(arguments, "optionSet").ok_or_else(invalid)?;
    let page = number(arguments, "page").unwrap_or(1);
    let (rows, total) = option_queries::list(
        ctx.kernel.db.pool(),
        &set_key,
        text(arguments, "parentCode").as_deref(),
        text(arguments, "query").as_deref(),
        &ctx.task.locale,
        page,
    )
    .await
    .map_err(failure)?;
    let items: Vec<Value> = rows.iter().map(|row| json!({ "code": row.code, "label": row.label, "parentCode": row.parent_code })).collect();
    Ok(ToolOutcome::data(json!({ "items": items, "total": total, "page": page, "pageSize": option_queries::PAGE_SIZE })))
}
