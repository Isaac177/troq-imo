pub const REPORT_OPEN_INDEX: &str = "offer_reports_one_open_idx";
pub const OFFER_LIVE_INDEX: &str = "offers_one_live_per_property_kind_idx";

pub fn unique_violation(error: &sqlx::Error, constraint: &str) -> bool {
    matches!(error, sqlx::Error::Database(database)
        if database.code().as_deref() == Some("23505") && database.constraint() == Some(constraint))
}
