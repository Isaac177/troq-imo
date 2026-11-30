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

const DESCRIPTION_RULE: &str = "At least 100 words, in two or three plain paragraphs. Describe the setting and surroundings, the rooms and layout, the condition, and what the buyer or tenant gets. Use only facts you know, and write the same content in the other language.";

fn post_fields() -> Value {
    json!({
        "titleEn": { "type": "string" },
        "titleFr": { "type": "string" },
        "descriptionEn": { "type": "string", "description": DESCRIPTION_RULE },
        "descriptionFr": { "type": "string", "description": DESCRIPTION_RULE },
        "price": { "type": "string", "description": "Amount in CDF as digits only. Leave empty when priceOnRequest is true." },
        "priceOnRequest": { "type": "boolean", "description": "Set true when the owner says the price is on request. The price is then not shown and must not be invented." },
        "areaSqm": { "type": "number" },
        "plotAreaSqm": { "type": "number" },
        "bedrooms": { "type": "integer" },
        "bathrooms": { "type": "integer" },
        "rooms": { "type": "integer" },
        "documentType": { "type": "string" },
        "evidence": evidence_schema(),
    })
}

fn standalone_fields() -> Value {
    json!({
        "propertyType": { "type": "string", "description": "Code from get_property_type_catalog. Needed when the post has no property." },
        "neighborhood": { "type": "string" },
        "addressLine": { "type": "string" },
        "latitude": { "type": "number" },
        "longitude": { "type": "number" },
        "amenities": { "type": "array", "items": { "type": "string" } },
        "houseRulesEn": { "type": "string" },
        "houseRulesFr": { "type": "string" },
        "petsPolicy": { "type": "string", "enum": ["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"] },
        "smokingPolicy": { "type": "string", "enum": ["NOT_ALLOWED", "ALLOWED"] },
    })
}

fn evidence_schema() -> Value {
    json!({
        "type": "object",
        "description": "One entry per fact field you set (price, documentType, addressLine, areaSqm, plotAreaSqm, bedrooms, bathrooms, rooms, propertyType), keyed by the field name. source is owner_request or owner_answer when the owner stated it, photo when a photo shows it (not allowed for price, documentType, addressLine, areaSqm, plotAreaSqm), or existing_record when it comes from a record you read. A number from the owner must appear in the owner's words. photo needs mediaIds from analyze_photos.",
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

pub fn definitions() -> Vec<Value> {
    vec![
        tool("get_creation_context", "Return the city, owner, locale, enabled offer kinds and the records the owner is working on.", json!({}), &[]),
        tool("find_properties", "Search the owner's properties.", json!({ "search": { "type": "string" }, "status": { "type": "string" }, "page": { "type": "integer" } }), &[]),
        tool("get_property", "Load one property of the owner. Defaults to the property attached to the task.", json!({ "propertyId": { "type": "string" } }), &[]),
        tool("get_property_posts", "List the posts of a property. Defaults to the property attached to the task.", json!({ "propertyId": { "type": "string" }, "page": { "type": "integer" } }), &[]),
        tool("get_property_type_catalog", "Return the active property types with their fields, required fields and compatible offer kinds.", json!({}), &[]),
        tool("get_moderation_feedback", "Return the moderation decision on a post: its status, the reason code and the guidance the reviewer wrote. Use it when a post was sent back or rejected, then fix what the guidance asks and never repeat the rejected content. Defaults to the post attached to the task.", json!({ "offerId": { "type": "string" } }), &[]),
        tool("get_post_readiness", "Check whether a post can be submitted and return the first blocker. Defaults to the post attached to the task.", json!({ "offerId": { "type": "string" } }), &[]),
        tool(
            "analyze_photos",
            "Look at the photos of the post or property attached to the task and return visual observations only: rooms, visible features, condition, quality issues and suggested descriptions. Photos never prove price, location, area, ownership or legal status.",
            json!({ "source": { "type": "string", "enum": ["post", "property", "attachments"], "description": "attachments are the photos the owner sent with the request." }, "offerId": { "type": "string" }, "propertyId": { "type": "string" } }),
            &[],
        ),
        tool(
            "attach_photos",
            "Add photos to a property or to a post draft. By default it adds the photos the owner sent with the request, with alt text taken from the photo analysis. With source property and target post it reuses the ready photos of the property on the post, without uploading anything. Call it after the record exists.",
            json!({ "target": { "type": "string", "enum": ["property", "post"] }, "source": { "type": "string", "enum": ["attachments", "property"], "description": "attachments (default) are the photos the owner sent; property reuses the property's own photos and needs target post." }, "propertyId": { "type": "string" }, "offerId": { "type": "string" } }),
            &["target"],
        ),
        tool(
            "create_property_draft",
            "Create a property draft for the owner. Use only facts the owner stated. Never invent a location, area or legal document.",
            json!({
                "nameEn": { "type": "string" }, "nameFr": { "type": "string" },
                "descriptionEn": { "type": "string", "description": DESCRIPTION_RULE }, "descriptionFr": { "type": "string", "description": DESCRIPTION_RULE },
                "addressLine": { "type": "string" }, "neighborhood": { "type": "string" },
                "amenities": { "type": "array", "items": { "type": "string" } },
                "houseRulesEn": { "type": "string" }, "houseRulesFr": { "type": "string" },
                "petsPolicy": { "type": "string", "enum": ["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"] },
                "smokingPolicy": { "type": "string", "enum": ["NOT_ALLOWED", "ALLOWED"] },
                "guestContactPhone": { "type": "string" }, "guestContactEmail": { "type": "string" },
                "propertyType": { "type": "string" },
                "areaSqm": { "type": "number" }, "plotAreaSqm": { "type": "number" },
                "bedrooms": { "type": "integer" }, "bathrooms": { "type": "integer" }, "rooms": { "type": "integer" },
                "documentType": { "type": "string" },
                "furnishedState": { "type": "string", "enum": ["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"] },
                "parkingSpaces": { "type": "integer" }, "floorNumber": { "type": "integer" }, "totalFloors": { "type": "integer" },
                "yearBuilt": { "type": "integer" }, "buildingCondition": { "type": "string", "enum": ["NEW", "GOOD", "TO_RENOVATE"] },
                "waterSupply": { "type": "string", "enum": ["NONE", "PUBLIC", "BOREHOLE", "TANKER", "RIVER"] },
                "electricitySupply": { "type": "string", "enum": ["NONE", "GRID", "GENERATOR", "SOLAR", "MIXED"] },
                "hasGuard": { "type": "boolean" }, "hasFence": { "type": "boolean" }, "hasCamera": { "type": "boolean" },
                "fencedPlot": { "type": "boolean" }, "roadAccess": { "type": "string", "enum": ["PAVED", "EARTH", "TRACK", "MAIN_ROAD"] },
                "distanceToMainRoadM": { "type": "integer" }, "availableFrom": { "type": "string" },
                "depositMonths": { "type": "integer" }, "minimumLeaseMonths": { "type": "integer" },
                "evidence": evidence_schema(),
            }),
            &["nameEn"],
        ),
        tool(
            "create_post_draft",
            "Create a sale or long-term rental post draft, on a property or standalone. Use standalone for a post built from photos or from the owner's words with no registered property, even when the photos are the only input. Set standalone to true, or give no propertyId and attach no property, to create a post with no registered property: it then needs propertyType and neighborhood and carries its own location, amenities and rules. A post on a property never repeats the facts the property already holds. Use only facts the owner stated. Ask for a missing price unless the owner says the price is on request; never invent one. A live post of the other kind on the same property blocks this, and the answer names the blocking post.",
            merged(
                merged(json!({ "propertyId": { "type": "string" }, "standalone": { "type": "boolean" }, "offerKind": { "type": "string", "enum": ["sale", "rent_long"] } }), post_fields()),
                standalone_fields(),
            ),
            &["offerKind", "titleEn", "titleFr"],
        ),
        tool(
            "update_post_draft",
            "Change fields of a post. A draft is edited in place. A live post is never overwritten: the change becomes a pending revision, the live post stays visible, and a reviewer decides. Tell the owner the change is waiting for review. Defaults to the post attached to the task.",
            merged(merged(json!({ "offerId": { "type": "string" } }), post_fields()), standalone_fields()),
            &[],
        ),
        tool(
            "submit_post",
            "Send a ready post to moderation. Only works when the owner allowed submission for this task.",
            json!({ "offerId": { "type": "string" } }),
            &[],
        ),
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
            .filter_map(|item| {
                item.pointer("/function/name")
                    .and_then(Value::as_str)
                    .map(String::from)
            })
            .collect();
        for name in [
            "get_creation_context",
            "find_properties",
            "get_property",
            "get_property_posts",
            "get_property_type_catalog",
            "get_post_readiness",
            "get_moderation_feedback",
            "analyze_photos",
            "attach_photos",
            "create_property_draft",
            "create_post_draft",
            "update_post_draft",
            "submit_post",
            "ask_owner",
            "finish",
        ] {
            assert_eq!(
                names
                    .iter()
                    .filter(|candidate| candidate.as_str() == name)
                    .count(),
                1,
                "{name}"
            );
        }
    }
}
