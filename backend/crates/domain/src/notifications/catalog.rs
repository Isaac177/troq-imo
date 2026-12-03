#[derive(Debug, Clone, Copy)]
pub struct EventDef {
    pub key: &'static str,
    pub category: &'static str,
    pub audience: &'static str,
    pub priority: &'static str,
    pub db_type: &'static str,
    pub default_email: bool,
}

const fn def(
    key: &'static str,
    audience: &'static str,
    priority: &'static str,
    db_type: &'static str,
    default_email: bool,
) -> EventDef {
    EventDef {
        key,
        category: "stays",
        audience,
        priority,
        db_type,
        default_email,
    }
}

const fn chat_def(
    key: &'static str,
    audience: &'static str,
    priority: &'static str,
    db_type: &'static str,
    default_email: bool,
) -> EventDef {
    EventDef {
        key,
        category: "chat",
        audience,
        priority,
        db_type,
        default_email,
    }
}

const fn plan_def(
    key: &'static str,
    audience: &'static str,
    priority: &'static str,
    db_type: &'static str,
    default_email: bool,
) -> EventDef {
    EventDef {
        key,
        category: "plans",
        audience,
        priority,
        db_type,
        default_email,
    }
}

const fn application_def(
    key: &'static str,
    audience: &'static str,
    priority: &'static str,
    db_type: &'static str,
    default_email: bool,
) -> EventDef {
    EventDef {
        key,
        category: "applications",
        audience,
        priority,
        db_type,
        default_email,
    }
}

const fn offer_def(
    key: &'static str,
    audience: &'static str,
    priority: &'static str,
    db_type: &'static str,
    default_email: bool,
) -> EventDef {
    EventDef {
        key,
        category: "offers",
        audience,
        priority,
        db_type,
        default_email,
    }
}

pub const APPLICATION_SUBMITTED_OWNER: &str = "application.submitted.owner";
pub const APPLICATION_REMINDER_OWNER: &str = "application.reminder.owner";
pub const APPLICATION_STATUS_CANDIDATE: &str = "application.status.candidate";
pub const OFFER_SUBMITTED_ADMIN: &str = "offer.submitted.admin";
pub const OFFER_APPROVED_OWNER: &str = "offer.approved.owner";
pub const OFFER_REJECTED_OWNER: &str = "offer.rejected.owner";
pub const OFFER_CHANGES_REQUESTED_OWNER: &str = "offer.changes_requested.owner";
pub const OFFER_MESSAGE_OWNER: &str = "offer.message.owner";
pub const OFFER_MESSAGE_BUYER: &str = "offer.message.buyer";
pub const OFFER_EXPIRING_OWNER: &str = "offer.expiring.owner";
pub const OFFER_EXPIRED_OWNER: &str = "offer.expired.owner";
pub const OFFER_NEW_FROM_FOLLOWED: &str = "offer.new.followed";
pub const CHAT_MESSAGE_USER: &str = "chat.message.user";
pub const CHAT_MESSAGE_OWNER: &str = "chat.message.owner";
pub const CHAT_MESSAGE_STAFF: &str = "chat.message.staff";
pub const OFFER_REPORT_ADMIN: &str = "offer.report.admin";
pub const OFFER_REVISION_SUBMITTED_ADMIN: &str = "offer.revision_submitted.admin";
pub const OFFER_REVISION_APPROVED_OWNER: &str = "offer.revision_approved.owner";
pub const OFFER_REVISION_REJECTED_OWNER: &str = "offer.revision_rejected.owner";
pub const PLAN_PAYMENT_REQUESTED_ADMIN: &str = "plan.payment_requested.admin";
pub const PLAN_PAYMENT_APPROVED_OWNER: &str = "plan.payment_approved.owner";
pub const PLAN_PAYMENT_REJECTED_OWNER: &str = "plan.payment_rejected.owner";
pub const PLAN_SUBSCRIPTION_EXPIRED_OWNER: &str = "plan.subscription_expired.owner";
pub const PLAN_SUBSCRIPTION_EXPIRING_OWNER: &str = "plan.subscription_expiring.owner";
pub const PLAN_CREDITS_COMPLETED_OWNER: &str = "plan.credit_purchase_completed.owner";
pub const PLAN_CREDITS_FAILED_OWNER: &str = "plan.credit_purchase_failed.owner";

pub const RESERVATION_HELD_OWNER: &str = "stay.reservation_held.owner";
pub const RESERVATION_ACCEPTED_GUEST: &str = "stay.reservation_accepted.guest";
pub const RESERVATION_CANCELLED_GUEST: &str = "stay.reservation_cancelled.guest";
pub const RESERVATION_CANCELLED_OWNER: &str = "stay.reservation_cancelled.owner";
pub const DAMAGE_CLAIMED_GUEST: &str = "stay.damage_claimed.guest";
pub const AMENDMENT_PROPOSED_GUEST: &str = "stay.amendment_proposed.guest";
pub const AMENDMENT_DECLINED_OWNER: &str = "stay.amendment_declined.owner";
pub const AMENDMENT_ACCEPTED_OWNER: &str = "stay.amendment_accepted.owner";
pub const MESSAGE_GUEST: &str = "stay.message.guest";
pub const MESSAGE_OWNER: &str = "stay.message.owner";
pub const REVIEW_SUBMITTED_OWNER: &str = "stay.review_submitted.owner";
pub const REVIEW_REPLIED_GUEST: &str = "stay.review_replied.guest";
pub const SPECIAL_REQUEST_DECIDED_GUEST: &str = "stay.special_request_decided.guest";
pub const PROPERTY_CREATED_ADMIN: &str = "stay.property_created.admin";
pub const REVISION_SUBMITTED_ADMIN: &str = "stay.revision_submitted.admin";
pub const PROPERTY_SUSPENDED_OWNER: &str = "stay.property_suspended.owner";
pub const PROPERTY_REINSTATED_OWNER: &str = "stay.property_reinstated.owner";
pub const CASE_OPENED_ADMIN: &str = "stay.case_opened.admin";
pub const CASE_OPENED_OWNER: &str = "stay.case_opened.owner";
pub const CASE_CLOSED_PARTIES: &str = "stay.case_closed.parties";
pub const TRANSFER_REQUESTED_OWNER: &str = "stay.transfer_requested.owner";
pub const TRANSFER_ACCEPTED_OWNER: &str = "stay.transfer_accepted.owner";
pub const TRANSFER_CANCELLED_OWNER: &str = "stay.transfer_cancelled.owner";

pub static EVENTS: &[EventDef] = &[
    def(RESERVATION_HELD_OWNER, "owner", "HIGH", "REMINDER", false),
    def(RESERVATION_ACCEPTED_GUEST, "guest", "HIGH", "INFO", true),
    def(RESERVATION_CANCELLED_GUEST, "guest", "HIGH", "ALERT", true),
    def(RESERVATION_CANCELLED_OWNER, "owner", "HIGH", "ALERT", false),
    def(DAMAGE_CLAIMED_GUEST, "guest", "HIGH", "ALERT", true),
    def(AMENDMENT_PROPOSED_GUEST, "guest", "HIGH", "REMINDER", false),
    def(AMENDMENT_DECLINED_OWNER, "owner", "NORMAL", "INFO", false),
    def(AMENDMENT_ACCEPTED_OWNER, "owner", "NORMAL", "INFO", false),
    def(MESSAGE_GUEST, "guest", "NORMAL", "MESSAGE", false),
    def(MESSAGE_OWNER, "owner", "NORMAL", "MESSAGE", false),
    def(
        REVIEW_SUBMITTED_OWNER,
        "owner",
        "NORMAL",
        "REVIEW_RECEIVED",
        false,
    ),
    def(
        REVIEW_REPLIED_GUEST,
        "guest",
        "NORMAL",
        "REVIEW_RECEIVED",
        false,
    ),
    def(
        SPECIAL_REQUEST_DECIDED_GUEST,
        "guest",
        "HIGH",
        "INFO",
        false,
    ),
    def(PROPERTY_CREATED_ADMIN, "admin", "NORMAL", "INFO", false),
    def(REVISION_SUBMITTED_ADMIN, "admin", "NORMAL", "INFO", false),
    def(PROPERTY_SUSPENDED_OWNER, "owner", "URGENT", "ALERT", true),
    def(PROPERTY_REINSTATED_OWNER, "owner", "HIGH", "INFO", true),
    def(CASE_OPENED_ADMIN, "admin", "HIGH", "ALERT", false),
    def(CASE_OPENED_OWNER, "owner", "HIGH", "ALERT", false),
    def(CASE_CLOSED_PARTIES, "owner", "NORMAL", "INFO", false),
    def(TRANSFER_REQUESTED_OWNER, "owner", "HIGH", "REMINDER", true),
    def(TRANSFER_ACCEPTED_OWNER, "owner", "HIGH", "INFO", true),
    def(TRANSFER_CANCELLED_OWNER, "owner", "NORMAL", "INFO", false),
    offer_def(OFFER_SUBMITTED_ADMIN, "admin", "NORMAL", "INFO", false),
    offer_def(OFFER_APPROVED_OWNER, "owner", "HIGH", "INFO", true),
    offer_def(OFFER_REJECTED_OWNER, "owner", "HIGH", "ALERT", true),
    offer_def(
        OFFER_CHANGES_REQUESTED_OWNER,
        "owner",
        "NORMAL",
        "REMINDER",
        false,
    ),
    offer_def(OFFER_MESSAGE_OWNER, "owner", "NORMAL", "MESSAGE", false),
    offer_def(OFFER_MESSAGE_BUYER, "guest", "NORMAL", "MESSAGE", false),
    offer_def(OFFER_EXPIRING_OWNER, "owner", "NORMAL", "REMINDER", false),
    offer_def(OFFER_EXPIRED_OWNER, "owner", "NORMAL", "ALERT", true),
    offer_def(OFFER_NEW_FROM_FOLLOWED, "guest", "NORMAL", "INFO", false),
    chat_def(CHAT_MESSAGE_USER, "guest", "NORMAL", "MESSAGE", false),
    chat_def(CHAT_MESSAGE_OWNER, "owner", "NORMAL", "MESSAGE", false),
    chat_def(CHAT_MESSAGE_STAFF, "admin", "NORMAL", "MESSAGE", false),
    offer_def(OFFER_REPORT_ADMIN, "admin", "HIGH", "ALERT", false),
    offer_def(
        OFFER_REVISION_SUBMITTED_ADMIN,
        "admin",
        "NORMAL",
        "INFO",
        false,
    ),
    offer_def(OFFER_REVISION_APPROVED_OWNER, "owner", "HIGH", "INFO", true),
    offer_def(
        OFFER_REVISION_REJECTED_OWNER,
        "owner",
        "HIGH",
        "ALERT",
        true,
    ),
    plan_def(
        PLAN_PAYMENT_REQUESTED_ADMIN,
        "admin",
        "NORMAL",
        "REMINDER",
        false,
    ),
    plan_def(PLAN_PAYMENT_APPROVED_OWNER, "owner", "HIGH", "INFO", true),
    plan_def(PLAN_PAYMENT_REJECTED_OWNER, "owner", "HIGH", "ALERT", true),
    plan_def(
        PLAN_SUBSCRIPTION_EXPIRING_OWNER,
        "owner",
        "NORMAL",
        "REMINDER",
        false,
    ),
    plan_def(
        PLAN_SUBSCRIPTION_EXPIRED_OWNER,
        "owner",
        "NORMAL",
        "ALERT",
        true,
    ),
    plan_def(PLAN_CREDITS_COMPLETED_OWNER, "owner", "HIGH", "INFO", true),
    plan_def(PLAN_CREDITS_FAILED_OWNER, "owner", "HIGH", "ALERT", true),
    application_def(APPLICATION_SUBMITTED_OWNER, "owner", "HIGH", "INFO", true),
    application_def(APPLICATION_REMINDER_OWNER, "owner", "NORMAL", "REMINDER", false),
    application_def(APPLICATION_STATUS_CANDIDATE, "guest", "HIGH", "INFO", true),
];

pub fn for_audience(audience: &str) -> impl Iterator<Item = &'static EventDef> + '_ {
    EVENTS.iter().filter(move |event| event.audience == audience)
}

pub fn find(key: &str) -> Option<&'static EventDef> {
    EVENTS.iter().find(|event| event.key == key)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keys_are_unique_and_scoped() {
        for (index, event) in EVENTS.iter().enumerate() {
            assert!(
                event.key.starts_with("stay.")
                    || event.key.starts_with("offer.")
                    || event.key.starts_with("chat.")
                    || event.key.starts_with("plan.")
                    || event.key.starts_with("application.")
            );
            assert!(EVENTS
                .iter()
                .skip(index + 1)
                .all(|other| other.key != event.key));
        }
        assert_eq!(EVENTS.len(), 46);
    }

    #[test]
    fn suspension_is_urgent_and_emailed() {
        let event = find(PROPERTY_SUSPENDED_OWNER).unwrap();
        assert_eq!(event.priority, "URGENT");
        assert!(event.default_email);
    }

    #[test]
    fn audiences_are_the_three_apps() {
        assert!(EVENTS
            .iter()
            .all(|event| ["guest", "owner", "admin"].contains(&event.audience)));
    }
}
