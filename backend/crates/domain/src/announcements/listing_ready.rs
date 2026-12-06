use std::sync::Arc;

use kernel::city::City;
use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::PgPool;

use super::listing_content::{default_period, field_error, locale, ListingContent};
use super::messages::{OFFER_CATEGORY_REQUIRED, OFFER_DESCRIPTION_REQUIRED, OFFER_TITLE_REQUIRED};
use crate::catalog::schema::EffectiveSchema;
use crate::catalog::{check_listing, check_price, load_effective, validate_attributes, violations_into_result, ListingRuleInput};
use crate::locations::resolve_region;

#[derive(Debug, Clone, Copy)]
pub struct CheckContext<'a> {
    pub seller_type: &'a str,
    pub photo_count: i32,
    pub publishing: bool,
}

pub struct Prepared {
    pub content: ListingContent,
    pub schema: Arc<EffectiveSchema>,
}

pub async fn prepare(pool: &PgPool, city: City, content: ListingContent, ctx: CheckContext<'_>) -> Result<Prepared> {
    let category_id = content
        .category_id
        .as_deref()
        .filter(|id| !id.is_empty())
        .ok_or_else(|| Error::bad_request(OFFER_CATEGORY_REQUIRED))?;
    let schema = load_effective(pool, category_id, city).await?;
    schema.ensure_leaf()?;
    let content = check_content(content, &schema, ctx)?;
    if let Some(region_id) = content.region_id.as_deref() {
        resolve_region(pool, city, region_id).await?;
    }
    Ok(Prepared { content, schema })
}

pub fn check_content(
    mut content: ListingContent,
    schema: &EffectiveSchema,
    ctx: CheckContext<'_>,
) -> Result<ListingContent> {
    let rules = &schema.rules;
    let source = content.source_locale.clone().ok_or_else(|| field_error("sourceLocale", "required"))?;
    locale(&source)?;
    let listing_type = content.listing_type.clone().ok_or_else(|| field_error("listingType", "required"))?;
    let model = content.price.model.clone().ok_or_else(|| field_error("price.model", "required"))?;
    if content.price.period.is_none() {
        content.price.period = default_period(Some(&listing_type), &rules.price_periods);
    }
    check_listing(
        rules,
        &ListingRuleInput {
            listing_type: &listing_type,
            price_model: &model,
            price_period: content.price.period.as_deref(),
            photo_count: ctx.photo_count,
            seller_type: ctx.seller_type,
            publishing: ctx.publishing,
        },
    )?;
    check_price(&model, content.price.cdf.or(content.price.usd), content.price.max_cdf.or(content.price.max_usd))?;
    violations_into_result(validate_attributes(schema, &content.attributes, ctx.publishing))?;
    if ctx.publishing {
        let (title, description) = content.source_text();
        if title.is_empty() {
            return Err(Error::bad_request(OFFER_TITLE_REQUIRED).with_params(json!({ "field": "title" })));
        }
        if description.is_empty() {
            return Err(Error::conflict(OFFER_DESCRIPTION_REQUIRED));
        }
    }
    Ok(content)
}

pub fn missing_keys(error: &Error) -> Vec<String> {
    let Some(params) = error.params() else { return Vec::new() };
    if let Some(list) = params.get("violations").and_then(|value| value.as_array()) {
        return list
            .iter()
            .filter(|item| item.get("code").and_then(|code| code.as_str()) == Some("ATTRIBUTE_REQUIRED"))
            .filter_map(|item| item.get("key").and_then(|key| key.as_str()).map(str::to_string))
            .collect();
    }
    params
        .get("key")
        .or_else(|| params.get("field"))
        .and_then(|value| value.as_str())
        .map(|value| vec![value.to_string()])
        .unwrap_or_default()
}
