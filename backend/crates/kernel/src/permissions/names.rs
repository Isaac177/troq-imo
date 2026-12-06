pub const PROPERTIES_READ: &str = "properties.read";
pub const PROPERTIES_WRITE: &str = "properties.write";
pub const PROPERTIES_CONFIGURE: &str = "properties.configure";
pub const PROPERTIES_MODERATE: &str = "properties.moderate";
pub const OFFERS_READ: &str = "offers.read";
pub const OFFERS_WRITE: &str = "offers.write";
pub const OFFERS_PUBLISH: &str = "offers.publish";
pub const OFFERS_MODERATE: &str = "offers.moderate";
pub const REPORTS_READ: &str = "reports.read";
pub const REPORTS_DECIDE: &str = "reports.decide";
pub const PLANS_READ: &str = "plans.read";
pub const PLANS_PURCHASE: &str = "plans.purchase";
pub const PLANS_MANAGE: &str = "plans.manage";
pub const PLANS_APPROVE: &str = "plans.approve";
pub const OWNERS_READ: &str = "owners.read";
pub const OWNERS_WRITE: &str = "owners.write";
pub const INVENTORY_WRITE: &str = "inventory.write";
pub const INVENTORY_INTEGRATIONS: &str = "inventory.integrations";
pub const PRICING_WRITE: &str = "pricing.write";
pub const PRICING_CAMPAIGNS: &str = "pricing.campaigns";
pub const RESERVATIONS_READ: &str = "reservations.read";
pub const RESERVATIONS_WRITE: &str = "reservations.write";
pub const RESERVATIONS_GUEST_DETAILS: &str = "reservations.guest_details";
pub const OPERATIONS_CHECKIN: &str = "operations.checkin";
pub const OPERATIONS_HOUSEKEEPING: &str = "operations.housekeeping";
pub const OPERATIONS_MAINTENANCE: &str = "operations.maintenance";
pub const MESSAGES_WRITE: &str = "messages.write";
pub const CASES_WRITE: &str = "cases.write";
pub const REVIEWS_WRITE: &str = "reviews.write";
pub const REVIEWS_MODERATE: &str = "reviews.moderate";
pub const BILLING_READ: &str = "billing.read";
pub const BILLING_REQUEST_REFUNDS: &str = "billing.request_refunds";
pub const BILLING_APPROVE_REFUNDS: &str = "billing.approve_refunds";
pub const BILLING_PAYOUT_DETAILS: &str = "billing.payout_details";
pub const BILLING_SETTLEMENTS: &str = "billing.settlements";
pub const BILLING_APPROVE_PAYOUTS: &str = "billing.approve_payouts";
pub const ANALYTICS_READ: &str = "analytics.read";
pub const ANALYTICS_EXPORT: &str = "analytics.export";
pub const OWNERS_TEAM: &str = "owners.team";
pub const OWNERS_SETTINGS: &str = "owners.settings";
pub const OWNERS_REVIEW_APPLICATIONS: &str = "owners.review_applications";
pub const AUDIT_READ: &str = "audit.read";
pub const AGENT_CONSUMPTION_READ: &str = "agent.consumption.read";
pub const DATA_TRASH: &str = "data.trash";
pub const DATA_PURGE: &str = "data.purge";
pub const USERS_MANAGE: &str = "users.manage";
pub const CHAT_SUPPORT: &str = "chat.support";
pub const CHAT_INITIATE: &str = "chat.initiate";
pub const CATEGORIES_READ: &str = "categories.read";
pub const CATEGORIES_WRITE: &str = "categories.write";
pub const ATTRIBUTES_WRITE: &str = "attributes.write";
pub const OPTIONS_WRITE: &str = "options.write";
pub const MODERATION_CATEGORY: &str = "moderation.category";
pub const PROMOTIONS_WRITE: &str = "promotions.write";
pub const LOCATIONS_WRITE: &str = "locations.write";
pub const APPLICATIONS_READ: &str = "applications.read";
pub const APPLICATIONS_WRITE: &str = "applications.write";
pub const TRUST_MANAGE: &str = "trust.manage";
pub const PAGES_WRITE: &str = "pages.write";

pub const ALL: &[&str] = &[
    PROPERTIES_READ,
    PROPERTIES_WRITE,
    PROPERTIES_CONFIGURE,
    PROPERTIES_MODERATE,
    OFFERS_READ,
    OFFERS_WRITE,
    OFFERS_PUBLISH,
    OFFERS_MODERATE,
    APPLICATIONS_READ,
    APPLICATIONS_WRITE,
    REPORTS_READ,
    REPORTS_DECIDE,
    PLANS_READ,
    PLANS_PURCHASE,
    PLANS_MANAGE,
    PLANS_APPROVE,
    AGENT_CONSUMPTION_READ,
    OWNERS_READ,
    OWNERS_WRITE,
    INVENTORY_WRITE,
    INVENTORY_INTEGRATIONS,
    PRICING_WRITE,
    PRICING_CAMPAIGNS,
    RESERVATIONS_READ,
    RESERVATIONS_WRITE,
    RESERVATIONS_GUEST_DETAILS,
    OPERATIONS_CHECKIN,
    OPERATIONS_HOUSEKEEPING,
    OPERATIONS_MAINTENANCE,
    MESSAGES_WRITE,
    CASES_WRITE,
    REVIEWS_WRITE,
    REVIEWS_MODERATE,
    BILLING_READ,
    BILLING_REQUEST_REFUNDS,
    BILLING_APPROVE_REFUNDS,
    BILLING_PAYOUT_DETAILS,
    BILLING_SETTLEMENTS,
    BILLING_APPROVE_PAYOUTS,
    ANALYTICS_READ,
    ANALYTICS_EXPORT,
    OWNERS_TEAM,
    OWNERS_SETTINGS,
    OWNERS_REVIEW_APPLICATIONS,
    AUDIT_READ,
    USERS_MANAGE,
    CHAT_SUPPORT,
    CHAT_INITIATE,
    LOCATIONS_WRITE,
    CATEGORIES_READ,
    CATEGORIES_WRITE,
    ATTRIBUTES_WRITE,
    OPTIONS_WRITE,
    MODERATION_CATEGORY,
    PROMOTIONS_WRITE,
    TRUST_MANAGE,
    PAGES_WRITE,
    DATA_TRASH,
    DATA_PURGE,
];

pub const LEGACY: &[(&str, &str)] = &[
    ("STAY_VIEW_PROPERTIES", PROPERTIES_READ),
    ("STAY_MANAGE_PROPERTIES", PROPERTIES_WRITE),
    ("STAY_MANAGE_CONFIGURATION", PROPERTIES_CONFIGURE),
    ("STAY_MODERATE_LISTINGS", PROPERTIES_MODERATE),
    ("STAY_MANAGE_AVAILABILITY", INVENTORY_WRITE),
    ("STAY_MANAGE_INTEGRATIONS", INVENTORY_INTEGRATIONS),
    ("STAY_MANAGE_RATES", PRICING_WRITE),
    ("STAY_MANAGE_CAMPAIGNS", PRICING_CAMPAIGNS),
    ("STAY_VIEW_RESERVATIONS", RESERVATIONS_READ),
    ("STAY_MANAGE_RESERVATIONS", RESERVATIONS_WRITE),
    ("STAY_VIEW_GUEST_DETAILS", RESERVATIONS_GUEST_DETAILS),
    ("STAY_MANAGE_CHECKIN", OPERATIONS_CHECKIN),
    ("STAY_MANAGE_HOUSEKEEPING", OPERATIONS_HOUSEKEEPING),
    ("STAY_MANAGE_MAINTENANCE", OPERATIONS_MAINTENANCE),
    ("STAY_MANAGE_MESSAGES", MESSAGES_WRITE),
    ("STAY_MANAGE_CASES", CASES_WRITE),
    ("STAY_MANAGE_REVIEWS", REVIEWS_WRITE),
    ("STAY_MODERATE_REVIEWS", REVIEWS_MODERATE),
    ("STAY_VIEW_FINANCE", BILLING_READ),
    ("STAY_REQUEST_REFUNDS", BILLING_REQUEST_REFUNDS),
    ("STAY_APPROVE_REFUNDS", BILLING_APPROVE_REFUNDS),
    ("STAY_MANAGE_PAYOUT_DETAILS", BILLING_PAYOUT_DETAILS),
    ("STAY_MANAGE_SETTLEMENTS", BILLING_SETTLEMENTS),
    ("STAY_APPROVE_PAYOUTS", BILLING_APPROVE_PAYOUTS),
    ("STAY_VIEW_ANALYTICS", ANALYTICS_READ),
    ("STAY_EXPORT_DATA", ANALYTICS_EXPORT),
    ("STAY_MANAGE_TEAM", OWNERS_TEAM),
    ("STAY_MANAGE_BUSINESS_SETTINGS", OWNERS_SETTINGS),
    ("STAY_REVIEW_APPLICATIONS", OWNERS_REVIEW_APPLICATIONS),
    ("STAY_VIEW_AUDIT", AUDIT_READ),
];

pub fn from_legacy(name: &str) -> Option<&'static str> {
    LEGACY
        .iter()
        .find(|(legacy, _)| *legacy == name)
        .map(|(_, current)| *current)
}

pub fn is_known(name: &str) -> bool {
    ALL.contains(&name)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_name_is_domain_dot_action() {
        for name in ALL {
            let (domain, action) = name.split_once('.').expect("domain.action");
            assert!(!domain.is_empty() && !action.is_empty());
            assert!(name
                .chars()
                .all(|c| c.is_ascii_lowercase() || c == '.' || c == '_'));
        }
    }

    #[test]
    fn names_are_unique() {
        let mut sorted = ALL.to_vec();
        sorted.sort_unstable();
        sorted.dedup();
        assert_eq!(sorted.len(), ALL.len());
    }

    #[test]
    fn every_legacy_permission_maps_to_a_known_name_once() {
        for (_, current) in LEGACY {
            assert!(is_known(current));
        }
        assert_eq!(from_legacy("STAY_VIEW_PROPERTIES"), Some(PROPERTIES_READ));
        assert_eq!(from_legacy("STAY_UNKNOWN"), None);
        assert!(ALL.len() > LEGACY.len());
    }
}
