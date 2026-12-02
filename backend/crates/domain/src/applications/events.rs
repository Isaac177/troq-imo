use serde_json::{json, Value};

pub const SUBMITTED: &str = "application.submitted";
pub const STATUS_CHANGED: &str = "application.status_changed";
pub const REMINDER: &str = "application.reminder";

pub fn submitted(
    application_id: &str,
    listing_id: &str,
    owner_id: &str,
    owner_user_id: Option<&str>,
    applicant_name: &str,
    title_en: &str,
    title_fr: &str,
) -> Value {
    json!({
        "applicationId": application_id,
        "listingId": listing_id,
        "ownerId": owner_id,
        "ownerUserId": owner_user_id,
        "applicantName": applicant_name,
        "listingTitle": title_en,
        "listingTitleFr": title_fr,
    })
}

pub fn status_changed(
    application_id: &str,
    listing_id: &str,
    applicant_user_id: &str,
    status: &str,
    title_en: &str,
    title_fr: &str,
) -> Value {
    json!({
        "applicationId": application_id,
        "listingId": listing_id,
        "applicantUserId": applicant_user_id,
        "status": status,
        "listingTitle": title_en,
        "listingTitleFr": title_fr,
    })
}

pub fn notifies_candidate(status: &str) -> bool {
    matches!(status, "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn submitted_payload_names_the_employer_user() {
        let data = submitted("a1", "l1", "o1", Some("u1"), "Joel K", "Accountant", "Comptable");
        assert_eq!(data["ownerUserId"], "u1");
        assert_eq!(data["listingTitleFr"], "Comptable");
    }

    #[test]
    fn only_decisions_notify_the_candidate() {
        assert!(notifies_candidate("REJECTED"));
        assert!(!notifies_candidate("VIEWED"));
        assert!(!notifies_candidate("WITHDRAWN"));
    }
}
