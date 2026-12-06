use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::{PgConnection, PgPool};

use super::checks;
use super::duplicates::duplicate_flags;
use super::messages::{MODERATION_LISTING_NOT_FOUND, MODERATION_REJECTED, REPORT_REASON_UNKNOWN};
use super::queries;
use super::rules::RuleSet;
use super::types::{outcome_of, Flag, Outcome};

pub async fn evaluate(pool: &PgPool, conn: &mut PgConnection, listing_id: &str) -> Result<(queries::Facts, Vec<Flag>)> {
    let facts = queries::facts(conn, listing_id)
        .await?
        .ok_or_else(|| Error::not_found(MODERATION_LISTING_NOT_FOUND))?;
    let texts = queries::texts(conn, listing_id).await?;
    let settings = queries::settings(pool).await?;
    let trust = queries::trust(conn, &facts.owner_id).await?;
    let mut flags = checks::seller_flags(&trust, &settings);
    if let Some(category_id) = facts.category_id.as_deref() {
        let rules = RuleSet::from_records(&crate::catalog::effective_rules_for(pool, category_id).await?);
        flags.extend(checks::text_flags(&rules, &texts));
        flags.extend(checks::verification_flags(&rules.verification, &trust.verification_level));
        let (today_all, today_category) = queries::posted_today(conn, &facts.owner_id, listing_id, Some(category_id)).await?;
        flags.extend(checks::velocity_flags(&rules, &facts, &settings, today_all, today_category));
        flags.extend(duplicate_flags(conn, &rules, &facts, &texts, &settings).await?);
        if let Some(rule) = &rules.price {
            let min_samples = settings.get("price_min_samples").copied().unwrap_or(15);
            let median = queries::price_median(conn, &facts, min_samples).await?;
            flags.extend(checks::price_flag(rule, facts.price_usd.or(facts.price_cdf), median));
        }
        if let Some(rule) = &rules.ticket {
            flags.extend(checks::ticket_flag(rule, facts.price_cdf, &facts.attributes));
        }
    }
    Ok((facts, flags))
}

pub async fn run_submit_checks(pool: &PgPool, conn: &mut PgConnection, listing_id: &str) -> Result<Outcome> {
    let (facts, flags) = evaluate(pool, conn, listing_id).await?;
    let outcome = outcome_of(&flags);
    if outcome == Outcome::Reject {
        return Err(Error::bad_request(MODERATION_REJECTED).with_params(json!({ "flags": flags })));
    }
    queries::record(conn, &facts, outcome.as_str(), &flags).await?;
    Ok(outcome)
}

pub async fn ensure_report_reason_exists(pool: &PgPool, code: &str) -> Result<()> {
    if queries::report_reason_exists(pool, code).await? {
        return Ok(());
    }
    Err(Error::bad_request(REPORT_REASON_UNKNOWN).with_params(json!({ "reasonCode": code })))
}

pub async fn validated_report_reason(pool: &PgPool, listing_id: &str, code: &str) -> Result<String> {
    if queries::report_reason_applies(pool, listing_id, code).await? {
        return Ok(code.to_string());
    }
    Err(Error::bad_request(REPORT_REASON_UNKNOWN).with_params(json!({ "reasonCode": code })))
}
