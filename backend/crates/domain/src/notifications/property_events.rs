use serde_json::Value;

use super::catalog as events;
use super::event_data::{text, with_names};
use super::notice::Notice;

fn property(notice: Notice, data: &Value, event: &str, entity: &str) -> Notice {
    let property_id = text(data, "propertyId");
    with_names(notice, data)
        .entity(entity, property_id)
        .dedupe(format!("{event}:{property_id}:{}", text(data, "revisionId")))
}

fn owner_notice(kind: &'static str, data: &Value, event: &str) -> Option<Notice> {
    let owner = text(data, "ownerUserId");
    (!owner.is_empty()).then(|| property(Notice::user(kind, owner), data, event, "property"))
}

pub fn property_notices(event: &str, data: &Value) -> Vec<Notice> {
    let found = match event {
        "property.created" => {
            Some(property(Notice::platform_team(events::PROPERTY_CREATED_ADMIN), data, event, "property"))
        }
        "property.revision.submitted" => {
            Some(property(Notice::platform_team(events::REVISION_SUBMITTED_ADMIN), data, event, "revision"))
        }
        "property.suspended" => owner_notice(events::PROPERTY_SUSPENDED_OWNER, data, event),
        "property.reinstated" => owner_notice(events::PROPERTY_REINSTATED_OWNER, data, event),
        _ => None,
    };
    found.into_iter().collect()
}

pub fn case_notices(event: &str, data: &Value) -> Vec<Notice> {    let owner = text(data, "ownerUserId");
    let case_id = text(data, "caseId");
    match event {
        "case.opened" => {
            let admins = Notice::platform_team(events::CASE_OPENED_ADMIN)
                .entity("case", case_id)
                .dedupe(format!("case.opened.admin:{case_id}"));
            let mut found = vec![admins];
            if !owner.is_empty() {
                found.push(
                    Notice::user(events::CASE_OPENED_OWNER, owner)
                        .entity("case", case_id)
                        .dedupe(format!("case.opened.owner:{case_id}")),
                );
            }
            found
        }
        "case.closed" if !owner.is_empty() => vec![Notice::user(events::CASE_CLOSED_PARTIES, owner)
            .entity("case", case_id)
            .dedupe(format!("case.closed:{case_id}"))],
        _ => Vec::new(),
    }
}

pub fn owner_notices(event: &str, data: &Value) -> Vec<Notice> {
    let owner_id = text(data, "ownerId");
    let transfer_id = text(data, "transferId");
    let user = match event {
        "owner.transfer_requested" => text(data, "toUserId"),
        "owner.transfer_accepted" => text(data, "fromUserId"),
        "owner.transfer_cancelled" => text(data, "toUserId"),
        _ => "",
    };
    if user.is_empty() {
        return Vec::new();
    }
    let event_key = match event {
        "owner.transfer_requested" => events::TRANSFER_REQUESTED_OWNER,
        "owner.transfer_accepted" => events::TRANSFER_ACCEPTED_OWNER,
        "owner.transfer_cancelled" => events::TRANSFER_CANCELLED_OWNER,
        _ => return Vec::new(),
    };
    vec![Notice::user(event_key, user)
        .param("ownerName", text(data, "ownerName"))
        .param("fromName", text(data, "fromName"))
        .param("toName", text(data, "toName"))
        .entity("owner", owner_id)
        .dedupe(format!("{event}:{transfer_id}"))]
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::notifications::notice::Target;
    use serde_json::json;

    #[test]
    fn property_created_targets_the_platform_team() {
        let data = json!({"propertyId": "p1", "propertyName": {"en": "Villa"}});
        let found = property_notices("property.created", &data);
        assert_eq!(found[0].event, events::PROPERTY_CREATED_ADMIN);
        assert_eq!(found[0].entity, Some(("property".into(), "p1".into())));
    }

    #[test]
    fn revision_uses_the_revision_entity_and_dedupe() {
        let data = json!({"propertyId": "p1", "revisionId": "v2"});
        let found = property_notices("property.revision.submitted", &data);
        assert_eq!(found[0].entity, Some(("revision".into(), "p1".into())));
        assert_eq!(found[0].dedupe_key.as_deref(), Some("property.revision.submitted:p1:v2"));
    }

    #[test]
    fn suspension_needs_an_owner() {
        let data = json!({"propertyId": "p1"});
        assert!(property_notices("property.suspended", &data).is_empty());
        let owned = json!({"propertyId": "p1", "ownerUserId": "h1"});
        assert_eq!(property_notices("property.reinstated", &owned)[0].event, events::PROPERTY_REINSTATED_OWNER);
    }

    #[test]
    fn case_opened_notifies_admins_and_owner() {
        let data = json!({"caseId": "c1", "ownerUserId": "h1"});
        assert_eq!(case_notices("case.opened", &data).len(), 2);
        assert_eq!(case_notices("case.opened", &json!({"caseId": "c1"})).len(), 1);
        assert_eq!(case_notices("case.closed", &data)[0].event, events::CASE_CLOSED_PARTIES);
        assert!(case_notices("case.closed", &json!({"caseId": "c1"})).is_empty());
    }

    #[test]
    fn transfer_request_targets_the_named_recipient() {
        let data = json!({"ownerId": "h1", "transferId": "t1", "toUserId": "u2", "ownerName": "Villa", "fromName": "Ada"});
        let found = owner_notices("owner.transfer_requested", &data);
        assert_eq!(found[0].event, events::TRANSFER_REQUESTED_OWNER);
        assert_eq!(found[0].target, Target::User("u2".into()));
        assert_eq!(found[0].params["fromName"], "Ada");
        assert_eq!(found[0].dedupe_key.as_deref(), Some("owner.transfer_requested:t1"));
    }
}
