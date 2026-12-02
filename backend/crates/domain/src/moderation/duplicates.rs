use std::collections::HashMap;

use kernel::error::Result;
use sqlx::PgConnection;

use super::queries::{self, Facts, TextRow};
use super::rules::RuleSet;
use super::types::{codes, Flag};

pub async fn duplicate_flags(
    conn: &mut PgConnection,
    rules: &RuleSet,
    facts: &Facts,
    texts: &[TextRow],
    settings: &HashMap<String, i64>,
) -> Result<Vec<Flag>> {
    let mut flags = Vec::new();
    if let Some(action) = rules.has_duplicate("TITLE") {
        let similarity = settings.get("duplicate_title_similarity_pct").copied().unwrap_or(85) as f64 / 100.0;
        let mut same_owner = false;
        let mut other_owner = false;
        for row in texts {
            same_owner = same_owner || queries::similar_title(conn, facts, &row.title, similarity, true).await?;
            other_owner = other_owner || queries::similar_title(conn, facts, &row.title, similarity, false).await?;
        }
        if same_owner {
            flags.push(Flag::plain(codes::DUPLICATE_SAME_OWNER, action));
        }
        if other_owner {
            flags.push(Flag::plain(codes::DUPLICATE_OTHER_OWNER, action));
        }
    }
    if let Some(action) = rules.has_duplicate("IMAGE_HASH") {
        if queries::shared_image(conn, facts).await? {
            flags.push(Flag::plain(codes::DUPLICATE_IMAGE, action));
        }
    }
    if let Some(action) = rules.has_duplicate("VIN") {
        if queries::shared_identifier(conn, facts, "vin").await? {
            flags.push(Flag::plain(codes::DUPLICATE_VIN, action));
        }
    }
    if let Some(action) = rules.has_duplicate("IMEI") {
        if queries::shared_identifier(conn, facts, "imei").await? {
            flags.push(Flag::plain(codes::DUPLICATE_IMEI, action));
        }
    }
    if let Some(action) = rules.has_duplicate("COORDINATES") {
        if queries::shared_coordinates(conn, facts).await? {
            flags.push(Flag::plain(codes::DUPLICATE_COORDINATES, action));
        }
    }
    Ok(flags)
}
