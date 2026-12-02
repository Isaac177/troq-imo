use serde_json::Value;

use super::catalog as events;
use super::event_data::text;
use super::notice::Notice;

pub fn status_labels(status: &str) -> (&'static str, &'static str) {
    match status {
        "SHORTLISTED" => ("shortlisted", "présélectionnée"),
        "INTERVIEW" => ("invited to interview", "retenue pour un entretien"),
        "REJECTED" => ("not selected", "non retenue"),
        "HIRED" => ("accepted", "acceptée"),
        _ => ("updated", "mise à jour"),
    }
}

fn titled(notice: Notice, data: &Value) -> Notice {
    notice
        .param("listingTitle", text(data, "listingTitle"))
        .param("listingTitleFr", text(data, "listingTitleFr"))
        .entity("application", text(data, "applicationId"))
}

fn to_owner(key: &'static str, data: &Value, dedupe: String) -> Vec<Notice> {
    let owner = text(data, "ownerUserId");
    if owner.is_empty() {
        return Vec::new();
    }
    vec![titled(Notice::user(key, owner), data).param("applicantName", text(data, "applicantName")).dedupe(dedupe)]
}

pub fn application_notices(event: &str, data: &Value) -> Vec<Notice> {
    let id = text(data, "applicationId");
    match event {
        "application.submitted" => to_owner(events::APPLICATION_SUBMITTED_OWNER, data, format!("application.submitted:{id}")),
        "application.reminder" => to_owner(events::APPLICATION_REMINDER_OWNER, data, format!("application.reminder:{id}")),
        "application.status_changed" => {
            let candidate = text(data, "applicantUserId");
            if candidate.is_empty() {
                return Vec::new();
            }
            let (en, fr) = status_labels(text(data, "status"));
            vec![titled(Notice::user(events::APPLICATION_STATUS_CANDIDATE, candidate), data)
                .param("statusLabel", en)
                .param("statusLabelFr", fr)
                .dedupe(format!("application.status:{id}:{}", text(data, "status")))]
        }
        _ => Vec::new(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn submission_and_reminder_reach_the_employer_user() {
        let data = json!({ "applicationId": "a1", "ownerUserId": "u-emp", "applicantName": "Joel", "listingTitle": "Accountant" });
        assert_eq!(application_notices("application.submitted", &data)[0].event, events::APPLICATION_SUBMITTED_OWNER);
        assert_eq!(application_notices("application.reminder", &data)[0].event, events::APPLICATION_REMINDER_OWNER);
        assert!(application_notices("application.submitted", &json!({ "applicationId": "a1" })).is_empty());
    }

    #[test]
    fn status_change_reaches_the_candidate_with_labels() {
        let data = json!({ "applicationId": "a1", "applicantUserId": "u-cand", "status": "REJECTED", "listingTitle": "Accountant" });
        let notices = application_notices("application.status_changed", &data);
        assert_eq!(notices[0].event, events::APPLICATION_STATUS_CANDIDATE);
        assert_eq!(notices[0].params["statusLabelFr"], "non retenue");
        assert!(application_notices("application.other", &data).is_empty());
    }
}
