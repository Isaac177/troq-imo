use kernel::permissions::names::PLANS_APPROVE;
use serde_json::Value;

use super::catalog as events;
use super::event_data::text;
use super::notice::Notice;

const PAYMENT_REVIEW_PERMISSIONS: &[&str] = &[PLANS_APPROVE];

fn named(notice: Notice, data: &Value) -> Notice {
    notice
        .param("planName", text(data, "planName"))
        .param("planNameFr", text(data, "planNameFr"))
        .param("ownerName", text(data, "ownerName"))
}

fn owner_notice(key: &'static str, data: &Value, entity: (&str, &str), dedupe: String) -> Option<Notice> {
    let owner = text(data, "ownerUserId");
    (!owner.is_empty()).then(|| named(Notice::user(key, owner), data).entity(entity.0, entity.1).dedupe(dedupe))
}

fn credit_notice(key: &'static str, data: &Value) -> Option<Notice> {
    let owner = text(data, "ownerUserId");
    let purchase_id = text(data, "purchaseId");
    (!owner.is_empty()).then(|| {
        Notice::user(key, owner)
            .param("creditsText", text(data, "creditsText"))
            .param("amountText", text(data, "amountText"))
            .entity("agent_credit_purchase", purchase_id)
            .dedupe(format!("{key}:{purchase_id}"))
    })
}

pub fn plan_notices(event: &str, data: &Value) -> Vec<Notice> {
    let payment_id = text(data, "paymentId");
    let found = match event {
        "plan.payment_requested" => Some(
            named(Notice::platform_team_for(events::PLAN_PAYMENT_REQUESTED_ADMIN, PAYMENT_REVIEW_PERMISSIONS), data)
                .entity("plan_payment", payment_id)
                .dedupe(format!("plan.payment_requested:{payment_id}")),
        ),
        "plan.payment_approved" => owner_notice(
            events::PLAN_PAYMENT_APPROVED_OWNER,
            data,
            ("plan_payment", payment_id),
            format!("plan.payment_approved:{payment_id}"),
        ),
        "plan.payment_rejected" => owner_notice(
            events::PLAN_PAYMENT_REJECTED_OWNER,
            data,
            ("plan_payment", payment_id),
            format!("plan.payment_rejected:{payment_id}"),
        ),
        "plan.subscription_expiring" => owner_notice(
            events::PLAN_SUBSCRIPTION_EXPIRING_OWNER,
            data,
            ("plan_subscription", text(data, "subscriptionId")),
            format!("plan.subscription_expiring:{}:{}", text(data, "subscriptionId"), text(data, "expiresAt")),
        ),
        "plan.subscription_expired" => owner_notice(
            events::PLAN_SUBSCRIPTION_EXPIRED_OWNER,
            data,
            ("plan_subscription", text(data, "subscriptionId")),
            format!("plan.subscription_expired:{}", text(data, "subscriptionId")),
        ),
        "plan.credit_purchase_completed" => credit_notice(events::PLAN_CREDITS_COMPLETED_OWNER, data),
        "plan.credit_purchase_failed" => credit_notice(events::PLAN_CREDITS_FAILED_OWNER, data),
        _ => None,
    };
    found.into_iter().collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn data() -> Value {
        json!({
            "paymentId": "pay1", "subscriptionId": "sub1", "ownerId": "o1", "ownerUserId": "u1",
            "ownerName": "Lake Homes", "planName": "Pro", "planNameFr": "Pro"
        })
    }

    #[test]
    fn requests_go_to_the_payment_reviewers() {
        let found = plan_notices("plan.payment_requested", &data());
        assert_eq!(found[0].event, events::PLAN_PAYMENT_REQUESTED_ADMIN);
        assert_eq!(found[0].entity, Some(("plan_payment".into(), "pay1".into())));
    }

    #[test]
    fn decisions_need_the_primary_user() {
        assert_eq!(plan_notices("plan.payment_approved", &data())[0].event, events::PLAN_PAYMENT_APPROVED_OWNER);
        let mut without = data();
        without["ownerUserId"] = Value::Null;
        assert!(plan_notices("plan.payment_rejected", &without).is_empty());
    }

    #[test]
    fn expiring_subscriptions_remind_the_primary_user() {
        let found = plan_notices("plan.subscription_expiring", &data());
        assert_eq!(found[0].event, events::PLAN_SUBSCRIPTION_EXPIRING_OWNER);
        assert_eq!(found[0].entity, Some(("plan_subscription".into(), "sub1".into())));
    }

    #[test]
    fn credit_purchase_decisions_reach_the_primary_user() {
        let mut credit = data();
        credit["purchaseId"] = json!("buy1");
        assert_eq!(plan_notices("plan.credit_purchase_completed", &credit)[0].event, events::PLAN_CREDITS_COMPLETED_OWNER);
        assert_eq!(plan_notices("plan.credit_purchase_failed", &credit)[0].entity, Some(("agent_credit_purchase".into(), "buy1".into())));
        credit["ownerUserId"] = Value::Null;
        assert!(plan_notices("plan.credit_purchase_failed", &credit).is_empty());
    }

    #[test]
    fn cancelled_requests_notify_nobody() {
        assert!(plan_notices("plan.payment_cancelled", &data()).is_empty());
    }
}
