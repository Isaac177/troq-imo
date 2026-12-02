use kernel::paging::PageRequest;
use serde_json::{json, Value};

use super::context::{offer_scope, owner_id, property_scope};
use super::{number, text, ToolContext, ToolOutcome};

const PROPERTY_KEYS: [&str; 14] = [
    "id", "nameEn", "nameFr", "status", "propertyType", "neighborhood", "addressLine", "areaSqm", "plotAreaSqm", "bedrooms", "bathrooms", "rooms", "documentType", "version",
];
const OFFER_KEYS: [&str; 16] = [
    "id", "propertyId", "offerKind", "status", "titleEn", "titleFr", "descriptionEn", "descriptionFr", "price", "pricePeriod", "areaSqm", "plotAreaSqm", "bedrooms", "bathrooms", "documentType", "version",
];

fn failure(error: kernel::Error) -> String {
    error.code().as_str().to_string()
}

pub fn pick(value: &Value, keys: &[&str]) -> Value {
    let mut out = serde_json::Map::new();
    for key in keys {
        if let Some(found) = value.get(*key) {
            out.insert((*key).to_string(), found.clone());
        }
    }
    Value::Object(out)
}

fn page_request(arguments: &Value) -> PageRequest {
    PageRequest {
        page: number(arguments, "page").filter(|value| *value >= 1).unwrap_or(1) as u32,
        page_size: 10,
    }
}

pub async fn creation_context(ctx: &ToolContext<'_>) -> Result<ToolOutcome, String> {
    let name: Option<String> = sqlx::query_scalar("SELECT display_name FROM owners WHERE id = $1")
        .bind(owner_id(ctx))
        .fetch_optional(ctx.kernel.db.pool())
        .await
        .map_err(|_| "AGENT_TOOL_FAILED".to_string())?;
    Ok(ToolOutcome::data(json!({
        "city": ctx.actor.city.code(),
        "timezone": ctx.actor.city.timezone(),
        "ownerId": owner_id(ctx),
        "ownerName": name,
        "locale": ctx.task.locale,
        "currency": "CDF",
        "offerKinds": ctx.kernel.config.product.codes(),
        "propertyId": ctx.task.property_id,
        "offerId": ctx.task.offer_id,
        "mayAskToSubmit": ctx.task.allow_submit,
    })))
}

pub async fn find_properties(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let query = domain::properties::PropertyListQuery {
        status: text(arguments, "status"),
        owner_id: Some(owner_id(ctx).to_string()),
        search: text(arguments, "search"),
        page: None,
        page_size: None,
    };
    let page = domain::properties::property_service::list(ctx.kernel.db.pool(), ctx.actor, &query, page_request(arguments)).await.map_err(failure)?;
    let items: Vec<Value> = page.items.iter().filter_map(|item| serde_json::to_value(item).ok()).map(|value| pick(&value, &PROPERTY_KEYS)).collect();
    Ok(ToolOutcome::data(json!({ "items": items, "total": page.total, "page": page.page })))
}

pub async fn get_property(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let id = property_scope(ctx, arguments).ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
    let property = domain::properties::property_service::get(ctx.kernel.db.pool(), ctx.actor, &id).await.map_err(failure)?;
    let value = serde_json::to_value(&property).map_err(|_| "AGENT_TOOL_FAILED".to_string())?;
    Ok(ToolOutcome::data(pick(&value, &PROPERTY_KEYS)))
}

pub async fn get_property_posts(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let id = property_scope(ctx, arguments).ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
    let query = domain::announcements::OwnerOfferQuery { status: None, listing_type: None, category_id: None, property_id: Some(id), q: None, page: None, page_size: None };
    let page = domain::announcements::offer_list(ctx.kernel, ctx.actor, owner_id(ctx), query, page_request(arguments)).await.map_err(failure)?;
    let items: Vec<Value> = page.items.iter().map(|item| pick(&domain::announcements::legacy_view(item), &OFFER_KEYS)).collect();
    Ok(ToolOutcome::data(json!({ "items": items, "total": page.total, "page": page.page })))
}

pub async fn property_type_catalog(ctx: &ToolContext<'_>) -> Result<ToolOutcome, String> {
    let kinds: Vec<String> = ctx.kernel.config.product.codes().into_iter().map(String::from).collect();
    let options = domain::properties::property_types::service::options(ctx.kernel.db.pool(), &kinds).await.map_err(failure)?;
    Ok(ToolOutcome::data(json!({ "propertyTypes": options })))
}

pub async fn post_readiness(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let id = offer_scope(ctx, arguments).ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
    let report = domain::announcements::offer_readiness(ctx.kernel, ctx.actor, owner_id(ctx), &id).await.map_err(failure)?;
    Ok(ToolOutcome::data(json!(report)))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pick_keeps_only_listed_keys() {
        let value = json!({ "id": "a", "secret": "x", "nameEn": "House" });
        assert_eq!(pick(&value, &["id", "nameEn", "missing"]), json!({ "id": "a", "nameEn": "House" }));
    }
}
