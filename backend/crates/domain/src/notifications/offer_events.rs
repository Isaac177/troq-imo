use kernel::permissions::names::{OFFERS_MODERATE, REPORTS_READ};
use serde_json::Value;

use super::catalog as events;
use super::event_data::{preview, text};
use super::notice::Notice;

const OFFER_SUBMIT_PERMISSIONS: &[&str] = &[OFFERS_MODERATE];
const OFFER_REPORT_PERMISSIONS: &[&str] = &[REPORTS_READ, OFFERS_MODERATE];

fn titled(notice: Notice, data: &Value) -> Notice {
    notice
        .param("offerTitle", text(data, "offerTitle"))
        .param("offerTitleFr", text(data, "offerTitleFr"))
}

fn offer_entity(notice: Notice, data: &Value) -> Notice {
    notice.entity("offer", text(data, "offerId"))
}

fn owner_notice(key: &'static str, data: &Value, dedupe: String) -> Option<Notice> {
    let owner = text(data, "ownerUserId");
    (!owner.is_empty())
        .then(|| offer_entity(titled(Notice::user(key, owner), data), data).dedupe(dedupe))
}

fn reported(
    key: &'static str,
    permissions: &'static [&'static str],
    data: &Value,
    dedupe: String,
) -> Notice {
    offer_entity(
        titled(Notice::platform_team_for(key, permissions), data),
        data,
    )
    .dedupe(dedupe)
}

fn reported_report(data: &Value, dedupe: String) -> Notice {
    titled(
        Notice::platform_team_for(events::OFFER_REPORT_ADMIN, OFFER_REPORT_PERMISSIONS),
        data,
    )
    .entity("offer_report", text(data, "reportId"))
    .dedupe(dedupe)
}

fn message(data: &Value) -> Option<Notice> {
    let from_buyer = text(data, "senderRole").eq_ignore_ascii_case("BUYER");
    let (key, recipient) = if from_buyer {
        (events::OFFER_MESSAGE_OWNER, text(data, "ownerUserId"))
    } else {
        (events::OFFER_MESSAGE_BUYER, text(data, "buyerUserId"))
    };
    if recipient.is_empty() {
        return None;
    }
    let dedupe = format!(
        "offer.message_sent:{}:{}",
        text(data, "offerId"),
        text(data, "messageId")
    );
    Some(
        offer_entity(titled(Notice::user(key, recipient), data), data)
            .param("preview", preview(text(data, "body")))
            .dedupe(dedupe),
    )
}

pub fn offer_notices(event: &str, data: &Value) -> Vec<Notice> {
    let offer_id = text(data, "offerId");
    let found = match event {
        "offer.submitted" => Some(reported(
            events::OFFER_SUBMITTED_ADMIN,
            OFFER_SUBMIT_PERMISSIONS,
            data,
            format!("offer.submitted:{offer_id}"),
        )),
        "offer.approved" => owner_notice(
            events::OFFER_APPROVED_OWNER,
            data,
            format!("offer.approved:{offer_id}"),
        ),
        "offer.rejected" => owner_notice(
            events::OFFER_REJECTED_OWNER,
            data,
            format!("offer.rejected:{offer_id}:{}", text(data, "reasonCode")),
        ),
        "offer.changes_requested" => owner_notice(
            events::OFFER_CHANGES_REQUESTED_OWNER,
            data,
            format!(
                "offer.changes_requested:{offer_id}:{}",
                text(data, "reasonCode")
            ),
        ),
        "offer.message_sent" => message(data),
        "offer.expiring" => owner_notice(
            events::OFFER_EXPIRING_OWNER,
            data,
            format!("offer.expiring:{offer_id}:{}", text(data, "expiresAt")),
        ),
        "offer.expired" => owner_notice(
            events::OFFER_EXPIRED_OWNER,
            data,
            format!("offer.expired:{offer_id}"),
        ),
        "offer.report_created" => Some(reported_report(
            data,
            format!("offer.report_created:{}", text(data, "reportId")),
        )),
        "offer.revision_submitted" => Some(reported(
            events::OFFER_REVISION_SUBMITTED_ADMIN,
            OFFER_SUBMIT_PERMISSIONS,
            data,
            format!(
                "offer.revision_submitted:{offer_id}:{}",
                text(data, "revisionId")
            ),
        )),
        "offer.revision_approved" => owner_notice(
            events::OFFER_REVISION_APPROVED_OWNER,
            data,
            format!(
                "offer.revision_approved:{offer_id}:{}",
                text(data, "revisionId")
            ),
        ),
        "offer.revision_rejected" => owner_notice(
            events::OFFER_REVISION_REJECTED_OWNER,
            data,
            format!(
                "offer.revision_rejected:{offer_id}:{}",
                text(data, "revisionId")
            ),
        ),
        _ => None,
    };
    let mut notices: Vec<Notice> = found.into_iter().collect();
    if event == "offer.approved" {
        notices.extend(follower_notices(data, &offer_id));
    }
    notices
}

fn follower_notices(data: &Value, offer_id: &str) -> Vec<Notice> {
    let Some(followers) = data.get("followerUserIds").and_then(Value::as_array) else {
        return Vec::new();
    };
    followers
        .iter()
        .filter_map(Value::as_str)
        .filter(|user| !user.is_empty())
        .map(|user| {
            offer_entity(titled(Notice::user(events::OFFER_NEW_FROM_FOLLOWED, user), data), data)
                .param("sellerName", text(data, "ownerName"))
                .dedupe(format!("offer.followed:{offer_id}:{user}"))
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn data() -> Value {
        json!({
            "offerId": "o1", "ownerId": "h1", "ownerUserId": "u1", "buyerUserId": "b1",
            "offerTitle": "Villa", "offerTitleFr": "Villa FR", "reasonCode": "DUPLICATE",
            "messageId": "m1", "senderRole": "BUYER", "body": "Is the plot fenced?"
        })
    }

    #[test]
    fn submission_targets_the_platform_team() {
        let found = offer_notices("offer.submitted", &data());
        assert_eq!(found[0].event, events::OFFER_SUBMITTED_ADMIN);
        assert_eq!(found[0].entity, Some(("offer".into(), "o1".into())));
        assert_eq!(found[0].params["offerTitleFr"], "Villa FR");
    }

    #[test]
    fn owner_decisions_need_the_primary_user() {
        let found = offer_notices("offer.rejected", &data());
        assert_eq!(found[0].event, events::OFFER_REJECTED_OWNER);
        assert_eq!(
            found[0].dedupe_key.as_deref(),
            Some("offer.rejected:o1:DUPLICATE")
        );
        let mut missing = data();
        missing["ownerUserId"] = json!("");
        assert!(offer_notices("offer.approved", &missing).is_empty());
    }

    #[test]
    fn buyer_messages_go_to_the_owner_and_owner_messages_to_the_buyer() {
        let found = offer_notices("offer.message_sent", &data());
        assert_eq!(found[0].event, events::OFFER_MESSAGE_OWNER);
        assert_eq!(found[0].params["preview"], "Is the plot fenced?");
        let mut reply = data();
        reply["senderRole"] = json!("OWNER");
        assert_eq!(
            offer_notices("offer.message_sent", &reply)[0].event,
            events::OFFER_MESSAGE_BUYER
        );
    }

    #[test]
    fn reports_and_unknown_events() {
        let mut payload = data();
        payload["reportId"] = json!("r1");
        let found = offer_notices("offer.report_created", &payload);
        assert_eq!(found[0].event, events::OFFER_REPORT_ADMIN);
        assert_eq!(found[0].entity, Some(("offer_report".into(), "r1".into())));
        assert_eq!(
            found[0].dedupe_key.as_deref(),
            Some("offer.report_created:r1")
        );
        assert!(offer_notices("offer.updated", &payload).is_empty());
    }
}
