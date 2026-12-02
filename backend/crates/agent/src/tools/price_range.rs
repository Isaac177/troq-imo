use serde_json::{json, Value};

use super::listing_guard::failure;
use super::{text, ToolContext, ToolOutcome};

const FALLBACK_SAMPLES: i64 = 15;

fn invalid() -> String {
    "AGENT_TOOL_ARGUMENTS_INVALID".to_string()
}

pub async fn suggest(ctx: &ToolContext<'_>, arguments: &Value) -> Result<ToolOutcome, String> {
    let category_id = text(arguments, "categoryId").ok_or_else(invalid)?;
    let pool = ctx.kernel.db.pool();
    let minimum: i64 = sqlx::query_scalar("SELECT value_int::bigint FROM moderation_settings WHERE key = 'price_min_samples'")
        .fetch_optional(pool)
        .await
        .map_err(|error| failure(error.into()))?
        .unwrap_or(FALLBACK_SAMPLES);
    let row: (i64, Option<f64>, Option<f64>, Option<f64>) = sqlx::query_as(
        r#"SELECT count(*),
                  percentile_cont(0.25) WITHIN GROUP (ORDER BY l.price_cdf)::float8,
                  percentile_cont(0.5) WITHIN GROUP (ORDER BY l.price_cdf)::float8,
                  percentile_cont(0.75) WITHIN GROUP (ORDER BY l.price_cdf)::float8
           FROM listings l
           JOIN categories c ON c.id = l.category_id
           JOIN categories r ON r.id = $2 AND (c.path = r.path OR c.path LIKE r.path || '/%')
           WHERE l.city_id = $1 AND l.status = 'LIVE' AND l.price_cdf IS NOT NULL AND l.price_cdf > 0
             AND ($3::text IS NULL OR l.region_id = $3)"#,
    )
    .bind(ctx.actor.city.code())
    .bind(&category_id)
    .bind(text(arguments, "regionId"))
    .fetch_one(pool)
    .await
    .map_err(|error| failure(error.into()))?;
    let (samples, low, middle, high) = row;
    if samples < minimum {
        return Ok(ToolOutcome::data(json!({
            "samples": samples,
            "enough": false,
            "note": "Not enough comparable listings. Ask the owner for the price.",
        })));
    }
    let cdf = |minor: Option<f64>| minor.map(|value| (value / 100.0).round() as i64);
    Ok(ToolOutcome::data(json!({
        "samples": samples,
        "enough": true,
        "lowCdf": cdf(low),
        "medianCdf": cdf(middle),
        "highCdf": cdf(high),
        "note": "Reference only. Tell the owner the range and ask for the price. Never write it as the price without the owner's answer.",
    })))
}
