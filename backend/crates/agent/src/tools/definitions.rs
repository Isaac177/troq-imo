use serde_json::{json, Value};

fn tool(name: &str, description: &str, properties: Value, required: &[&str]) -> Value {
    json!({
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": { "type": "object", "properties": properties, "required": required, "additionalProperties": false },
        },
    })
}

const DESCRIPTION_RULE: &str = "At least minDescriptionWords words from get_category_schema, in plain paragraphs. Describe what the listing is, its condition and what the buyer or tenant gets. Use only facts you know.";
const PROPERTY_DESCRIPTION_RULE: &str = "At least 100 words, in two or three plain paragraphs. Describe the setting, the rooms and layout, the condition, and what the guest or tenant gets. Use only facts you know.";

fn listing_fields() -> Value {
    json!({
        "categoryId": { "type": "string", "description": "A leaf category id from search_categories." },
        "listingType": { "type": "string", "description": "One of the listingTypes of the category from get_category_schema." },
        "title": { "type": "string", "description": "Title in the owner's language." },
        "description": { "type": "string", "description": DESCRIPTION_RULE },
        "translations": {
            "type": "array",
            "description": "The same title and description in the other language.",
            "items": {
                "type": "object",
                "properties": { "locale": { "type": "string", "enum": ["en", "fr"] }, "title": { "type": "string" }, "description": { "type": "string", "description": DESCRIPTION_RULE } },
                "required": ["locale", "title"],
                "additionalProperties": false
            }
        },
        "price": {
            "type": "object",
            "description": "Amounts are CDF as digits only. model is one of the priceModels of the category. Use ON_REQUEST when the owner says the price is on request and leave cdf empty. Never invent a price.",
            "properties": {
                "model": { "type": "string" },
                "cdf": { "type": "string" },
                "maxCdf": { "type": "string" },
                "period": { "type": "string" },
                "unit": { "type": "string" }
            },
            "additionalProperties": false
        },
        "regionId": { "type": "string" },
        "regionName": { "type": "string", "description": "The commune or neighbourhood as the owner wrote it. Used as evidence only." },
        "location": { "type": "object", "properties": { "lat": { "type": "number" }, "lon": { "type": "number" } }, "required": ["lat", "lon"], "additionalProperties": false },
        "locationPrecision": { "type": "string" },
        "attributes": { "type": "object", "description": "Values keyed by the attribute keys of get_category_schema. Choice attributes take option codes from list_option_values." },
        "evidence": evidence_schema(),
    })
}

fn evidence_schema() -> Value {
    json!({
        "type": "object",
        "description": "One entry per fact you set, keyed by the fact key: price, price_max, region, and every attribute whose fact flag is true in get_category_schema. source is owner_request or owner_answer when the owner stated it, photo when a photo shows it (only for facts the photo analysis reports), or existing_record when it comes from a record you read. A number from the owner must appear in the owner's words. photo needs mediaIds from analyze_photos.",
        "additionalProperties": {
            "type": "object",
            "properties": {
                "source": { "type": "string", "enum": ["owner_request", "owner_answer", "photo", "existing_record"] },
                "detail": { "type": "string" },
                "mediaIds": { "type": "array", "items": { "type": "string" } },
                "confidence": { "type": "number" },
            },
            "required": ["source"],
        },
    })
}

fn merged(base: Value, extra: Value) -> Value {
    let mut out = base.as_object().cloned().unwrap_or_default();
    out.extend(extra.as_object().cloned().unwrap_or_default());
    Value::Object(out)
}

fn property_tool() -> Value {
    tool(
        "create_property_draft",
        "Create a stay property draft for the owner, for travel stays only. Use only facts the owner stated. Never invent a location, area or legal document.",
        json!({
            "nameEn": { "type": "string" }, "nameFr": { "type": "string" },
            "descriptionEn": { "type": "string", "description": PROPERTY_DESCRIPTION_RULE }, "descriptionFr": { "type": "string", "description": PROPERTY_DESCRIPTION_RULE },
            "addressLine": { "type": "string" }, "neighborhood": { "type": "string" },
            "amenities": { "type": "array", "items": { "type": "string" } },
            "houseRulesEn": { "type": "string" }, "houseRulesFr": { "type": "string" },
            "petsPolicy": { "type": "string", "enum": ["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"] },
            "smokingPolicy": { "type": "string", "enum": ["NOT_ALLOWED", "ALLOWED"] },
            "guestContactPhone": { "type": "string" }, "guestContactEmail": { "type": "string" },
            "evidence": evidence_schema(),
        }),
        &["nameEn"],
    )
}

pub fn definitions() -> Vec<Value> {
    vec![
        tool("get_creation_context", "Return the city, owner, locale and the records the owner is working on.", json!({}), &[]),
        tool("find_properties", "Search the owner's stay properties.", json!({ "search": { "type": "string" }, "status": { "type": "string" }, "page": { "type": "integer" } }), &[]),
        tool("get_property", "Load one property of the owner. Defaults to the property attached to the task.", json!({ "propertyId": { "type": "string" } }), &[]),
        tool("get_property_listings", "List the listings of a property. Defaults to the property attached to the task.", json!({ "propertyId": { "type": "string" }, "page": { "type": "integer" } }), &[]),
        tool("search_categories", "Find the leaf categories that fit what the owner sells, with their breadcrumb. Always call it before creating a listing unless the owner or the task already gave the category.", json!({ "query": { "type": "string", "description": "Words describing the item, for example used toyota corolla." } }), &["query"]),
        tool("get_category_schema", "Return the rules and the attributes of a leaf category: listing types, price models, photo limits, minimum description length, prohibited items and every attribute with its type, unit, option set and whether it is a fact that needs evidence. Call it before writing a listing and write only attributes it lists.", json!({ "categoryId": { "type": "string" } }), &["categoryId"]),
        tool("suggest_price_range", "Return the low, median and high price of comparable live listings in a category, optionally in one region. Use it only to inform the owner and ask for the price; it is never evidence and never the price itself. Returns enough false when there are too few comparable listings.", json!({ "categoryId": { "type": "string" }, "regionId": { "type": "string" }, "currency": { "type": "string", "enum": ["CDF", "USD"] } }), &["categoryId"]),
        tool("list_option_values", "List the codes and labels of an option set, optionally under a parent code (for example the models of a make) or filtered by a query. Use the code, never the label, in attributes.", json!({ "optionSet": { "type": "string" }, "parentCode": { "type": "string" }, "query": { "type": "string" }, "page": { "type": "integer" } }), &["optionSet"]),
        tool("get_moderation_feedback", "Return the moderation decision on a listing: its status, the reason code and the guidance the reviewer wrote. Use it when a listing was sent back or rejected, then fix what the guidance asks and never repeat the rejected content. Defaults to the listing attached to the task.", json!({ "listingId": { "type": "string" } }), &[]),
        tool("get_listing_readiness", "Check whether a listing can be submitted and return the first blocker. Defaults to the listing attached to the task.", json!({ "listingId": { "type": "string" } }), &[]),
        tool(
            "analyze_photos",
            "Look at the photos of the listing or property attached to the task, or the photos the owner sent, and return visual observations and the facts a photo can support for the category. Pass categoryId when known. Photos never prove price, location, ownership or legal status.",
            json!({ "source": { "type": "string", "enum": ["listing", "property", "attachments"], "description": "attachments are the photos the owner sent with the request." }, "categoryId": { "type": "string" }, "listingId": { "type": "string" }, "propertyId": { "type": "string" } }),
            &[],
        ),
        tool(
            "attach_photos",
            "Add photos to a property or to a listing draft. By default it adds the photos the owner sent with the request, with alt text taken from the photo analysis. With source property and target listing it reuses the ready photos of the property on the listing. Call it after the record exists.",
            json!({ "target": { "type": "string", "enum": ["property", "listing"] }, "source": { "type": "string", "enum": ["attachments", "property"] }, "propertyId": { "type": "string" }, "listingId": { "type": "string" } }),
            &["target"],
        ),
        property_tool(),
        tool(
            "create_listing_draft",
            "Create a listing draft in a leaf category. Give a property only for travel stays; set standalone true to ignore the property of the task. Use only facts the owner stated or a photo shows, and give evidence for every fact. Ask for a missing price unless the owner says it is on request.",
            merged(json!({ "propertyId": { "type": "string" }, "standalone": { "type": "boolean" } }), listing_fields()),
            &["categoryId", "listingType", "title"],
        ),
        tool(
            "update_listing_draft",
            "Change fields of a listing. A draft is edited in place. A live listing is never overwritten: the change becomes a pending revision and a reviewer decides, so tell the owner the change is waiting for review. Attributes are merged, a null value removes one. Defaults to the listing attached to the task.",
            merged(json!({ "listingId": { "type": "string" } }), listing_fields()),
            &[],
        ),
        tool("submit_listing", "Send a ready listing to moderation. Only works when the owner allowed submission for this task.", json!({ "listingId": { "type": "string" } }), &[]),
        tool(
            "ask_owner",
            "Ask the owner every question you still need, in one call, then stop. Each question has a kind: NUMBER for counts and measures (area, bedrooms, bathrooms, price, deposit), SINGLE for one choice from options, MULTI for several choices from options, TEXT for names, addresses and other words. Give options for SINGLE and MULTI only. Use it for price, exact location, legal document, ownership or any missing fact.",
            json!({
                "questions": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 5,
                    "items": {
                        "type": "object",
                        "properties": {
                            "prompt": { "type": "string" },
                            "field": { "type": "string" },
                            "kind": { "type": "string", "enum": ["TEXT", "NUMBER", "SINGLE", "MULTI"] },
                            "unit": { "type": "string" },
                            "options": {
                                "type": "array",
                                "maxItems": 12,
                                "items": {
                                    "type": "object",
                                    "properties": { "value": { "type": "string" }, "label": { "type": "string" } },
                                    "required": ["value", "label"],
                                    "additionalProperties": false
                                }
                            }
                        },
                        "required": ["prompt", "kind"],
                        "additionalProperties": false
                    }
                }
            }),
            &["questions"],
        ),
        tool("finish", "End the task with a short plain summary for the owner of what was done and what remains.", json!({ "summary": { "type": "string" } }), &["summary"]),
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_dispatchable_tool_is_defined_once() {
        let names: Vec<String> = definitions()
            .iter()
            .filter_map(|item| item.pointer("/function/name").and_then(Value::as_str).map(String::from))
            .collect();
        for name in [
            "get_creation_context",
            "find_properties",
            "get_property",
            "get_property_listings",
            "search_categories",
            "get_category_schema",
            "list_option_values",
            "get_listing_readiness",
            "get_moderation_feedback",
            "analyze_photos",
            "attach_photos",
            "create_property_draft",
            "create_listing_draft",
            "update_listing_draft",
            "submit_listing",
            "ask_owner",
            "finish",
        ] {
            assert_eq!(names.iter().filter(|candidate| candidate.as_str() == name).count(), 1, "{name}");
        }
    }
}
