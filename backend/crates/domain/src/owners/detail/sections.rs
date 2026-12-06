use crate::detail::Section;
use crate::record_number_sql as rn;


macro_rules! user_name {
    ($alias:literal) => {
        concat!("NULLIF(trim(concat_ws(' ', ", $alias, ".first_name, ", $alias, ".last_name)), '')")
    };
}

pub static SECTIONS: [Section; 28] = [
    Section {
        key: "members",
        select: concat!("m.id, m.user_id AS \"userId\", ", user_name!("u"), " AS name, u.email, u.phone, m.is_primary AS \"isPrimary\", m.status, u.last_login_at AS \"lastLoginAt\", m.created_at AS \"createdAt\", m.removed_at AS \"removedAt\""),
        from: "owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1",
        order: "m.is_primary DESC, m.created_at DESC",
    },
    Section {
        key: "statusHistory",
        select: concat!("h.id, h.status, h.reason_code AS \"reasonCode\", h.actor_user_id AS \"actorId\", ", user_name!("u"), " AS \"actorName\", h.created_at AS \"createdAt\""),
        from: "owner_status_history h LEFT JOIN identity_users u ON u.id = h.actor_user_id WHERE h.owner_id = $1",
        order: "h.created_at DESC",
    },
    Section {
        key: "applications",
        select: concat!("a.id, ", rn!("J", "a"), " AS \"recordNumber\", a.display_name AS \"displayName\", a.kind, a.status, a.reason_code AS \"reasonCode\", ", user_name!("u"), " AS \"applicantName\", a.applicant_user_id AS \"applicantId\", a.submitted_at AS \"submittedAt\", a.decided_at AS \"decidedAt\""),
        from: "owner_applications a LEFT JOIN identity_users u ON u.id = a.applicant_user_id WHERE a.owner_id = $1",
        order: "a.created_at DESC",
    },
    Section {
        key: "properties",
        select: concat!("p.id, ", rn!("P", "p"), " AS \"recordNumber\", p.\"nameEn\" AS name, p.status, p.neighborhood, p.property_type AS \"propertyType\", p.\"verificationStatus\" AS \"verification\", p.\"createdAt\" AS \"createdAt\", p.deleted_at AS \"deletedAt\""),
        from: "assets p WHERE p.\"operatorId\" = $1",
        order: "p.\"createdAt\" DESC",
    },
    Section {
        key: "posts",
        select: concat!("l.id, ", rn!("A", "l"), " AS \"recordNumber\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, l.status, l.listing_type AS \"listingType\", (l.price_cdf / 100.0)::float8 AS \"priceCdf\", (l.price_usd / 100.0)::float8 AS \"priceUsd\", l.published_at AS \"publishedAt\", l.expires_at AS \"expiresAt\", l.created_at AS \"createdAt\", l.deleted_at AS \"deletedAt\""),
        from: "listings l WHERE l.owner_id = $1",
        order: "l.created_at DESC",
    },
    Section {
        key: "reservations",
        select: concat!("r.id, ", rn!("R", "r"), " AS \"recordNumber\", r.reference, r.state, r.\"totalAmount\" AS \"totalAmount\", r.\"commissionAmount\" AS \"commissionAmount\", r.\"guestUserId\" AS \"guestId\", ", user_name!("g"), " AS \"guestName\", r.\"createdAt\" AS \"createdAt\""),
        from: "stay_reservations r LEFT JOIN identity_users g ON g.id = r.\"guestUserId\" WHERE r.\"operatorId\" = $1",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "reviews",
        select: concat!("v.id, v.rating, v.comment, v.status, v.\"operatorReply\" AS reply, v.\"guestUserId\" AS \"guestId\", ", user_name!("g"), " AS \"guestName\", v.\"createdAt\" AS \"createdAt\""),
        from: "stay_reviews v LEFT JOIN identity_users g ON g.id = v.\"guestUserId\" WHERE v.\"operatorId\" = $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "plans",
        select: "s.id, p.name_en AS \"planName\", s.status, s.started_at AS \"startedAt\", s.ends_at AS \"endsAt\", s.payment_id AS \"paymentId\"",
        from: "owner_plan_subscriptions s JOIN plans p ON p.id = s.plan_id WHERE s.owner_id = $1",
        order: "s.started_at DESC",
    },
    Section {
        key: "planPayments",
        select: concat!("t.id, ", rn!("T", "t"), " AS \"recordNumber\", t.plan_id AS \"planId\", t.amount_cdf AS \"amountCdf\", t.status, t.method, t.payment_ref AS \"paymentRef\", t.created_at AS \"createdAt\""),
        from: "plan_payments t WHERE t.owner_id = $1",
        order: "t.created_at DESC",
    },
    Section {
        key: "assistantPurchases",
        select: concat!("c.id, ", rn!("X", "c"), " AS \"recordNumber\", c.credits, c.amount_cdf AS \"amountCdf\", c.provider, c.status, c.payment_ref AS \"paymentRef\", c.created_at AS \"createdAt\""),
        from: "agent_credit_purchases c WHERE c.owner_id = $1",
        order: "c.created_at DESC",
    },
    Section {
        key: "assistantLedger",
        select: concat!("e.id, ", rn!("L", "e"), " AS \"recordNumber\", e.reason, e.credits, e.amount_cdf AS \"amountCdf\", e.note, e.created_at AS \"createdAt\""),
        from: "agent_credit_ledger e WHERE e.owner_id = $1",
        order: "e.created_at DESC",
    },
    Section {
        key: "assistantTasks",
        select: "k.id, k.kind, k.status, k.credits, k.cost_cdf AS \"costCdf\", k.model, k.step_count AS \"steps\", k.created_at AS \"createdAt\"",
        from: "agent_tasks k WHERE k.owner_id = $1",
        order: "k.created_at DESC",
    },
    Section {
        key: "commissionEntries",
        select: concat!("e.id, ", rn!("L", "e"), " AS \"recordNumber\", e.\"entryType\" AS \"entryType\", e.amount, e.\"balanceAfter\" AS \"balanceAfter\", e.\"reasonCode\" AS \"reasonCode\", e.note, e.\"createdAt\" AS \"createdAt\""),
        from: "stay_credit_entries e WHERE e.\"operatorId\" = $1",
        order: "e.\"createdAt\" DESC",
    },
    Section {
        key: "topups",
        select: "t.id, t.reference, t.amount, t.provider, t.state, t.\"createdAt\" AS \"createdAt\", t.\"settledAt\" AS \"settledAt\"",
        from: "stay_credit_topups t WHERE t.\"operatorId\" = $1",
        order: "t.\"createdAt\" DESC",
    },
    Section {
        key: "commissionRates",
        select: "c.id, c.\"rateBps\" AS \"rateBps\", c.\"effectiveFrom\" AS \"effectiveFrom\", c.\"reasonCode\" AS \"reasonCode\", c.note, c.\"createdAt\" AS \"createdAt\"",
        from: "stay_operator_commission_rates c WHERE c.\"operatorId\" = $1",
        order: "c.\"effectiveFrom\" DESC",
    },
    Section {
        key: "settlements",
        select: concat!("b.id, ", rn!("S", "b"), " AS \"recordNumber\", b.reference, b.\"periodFrom\" AS \"periodFrom\", b.\"periodTo\" AS \"periodTo\", b.\"reservationCount\" AS \"reservationCount\", b.\"commissionTotal\" AS \"commissionTotal\", b.state"),
        from: "stay_commission_batches b WHERE b.\"operatorId\" = $1",
        order: "b.\"periodTo\" DESC",
    },
    Section {
        key: "payoutAccounts",
        select: "a.method, a.account_name AS \"accountName\", a.account_number AS \"accountNumber\", a.provider, a.branch, a.updated_at AS \"updatedAt\"",
        from: "owner_payout_accounts a WHERE a.owner_id = $1",
        order: "a.updated_at DESC",
    },
    Section {
        key: "transfers",
        select: concat!("t.id, t.status, ", user_name!("f"), " AS \"fromName\", ", user_name!("g"), " AS \"toName\", t.requested_at AS \"requestedAt\", t.expires_at AS \"expiresAt\", t.resolved_at AS \"resolvedAt\""),
        from: "owner_transfers t LEFT JOIN identity_users f ON f.id = t.from_user_id LEFT JOIN identity_users g ON g.id = t.to_user_id WHERE t.owner_id = $1",
        order: "t.requested_at DESC",
    },
    Section {
        key: "trustEvents",
        select: "e.id, e.kind, e.reason_code AS \"reasonCode\", e.note, e.level, e.listing_id AS \"listingId\", e.expires_at AS \"expiresAt\", e.revoked_at AS \"revokedAt\", e.created_at AS \"createdAt\"",
        from: "seller_trust_events e WHERE e.owner_id = $1",
        order: "e.created_at DESC",
    },
    Section {
        key: "agreements",
        select: concat!("a.id, a.version_id AS \"versionId\", a.accepted_by_user_id AS \"userId\", ", user_name!("u"), " AS \"userName\", a.accepted_at AS \"acceptedAt\""),
        from: "identity_agreement_acceptances a LEFT JOIN identity_users u ON u.id = a.accepted_by_user_id WHERE a.owner_id = $1",
        order: "a.accepted_at DESC",
    },
    Section {
        key: "grants",
        select: concat!("g.id, g.user_id AS \"userId\", ", user_name!("u"), " AS \"userName\", g.permission, g.scope_type AS \"scopeType\", g.expires_at AS \"expiresAt\", g.created_at AS \"createdAt\""),
        from: "identity_grants g LEFT JOIN identity_users u ON u.id = g.user_id WHERE g.owner_id = $1",
        order: "g.created_at DESC",
    },
    Section {
        key: "conversations",
        select: concat!("c.id, ", rn!("H", "c"), " AS \"recordNumber\", c.kind, c.subject_type AS \"subjectType\", c.status, c.last_message_at AS \"lastMessageAt\", c.created_at AS \"createdAt\""),
        from: "chat_conversations c WHERE c.owner_id = $1",
        order: "COALESCE(c.last_message_at, c.created_at) DESC",
    },
    Section {
        key: "cases",
        select: concat!("c.id, ", rn!("C", "c"), " AS \"recordNumber\", c.\"caseType\" AS \"caseType\", c.reason, c.state, c.\"claimAmount\" AS \"claimAmount\", c.\"createdAt\" AS \"createdAt\""),
        from: "stay_cases c WHERE c.\"operatorId\" = $1",
        order: "c.\"createdAt\" DESC",
    },
    Section {
        key: "followers",
        select: concat!("f.user_id AS \"userId\", ", user_name!("u"), " AS name, f.created_at AS \"createdAt\""),
        from: "owner_followers f JOIN identity_users u ON u.id = f.user_id WHERE f.owner_id = $1",
        order: "f.created_at DESC",
    },
    Section {
        key: "postReports",
        select: concat!("r.id, r.listing_id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), l.id) AS title, r.reason_code AS \"reasonCode\", r.status, r.created_at AS \"createdAt\""),
        from: "listing_reports r JOIN listings l ON l.id = r.listing_id WHERE l.owner_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "activityPosts",
        select: concat!("l.id, ", rn!("A", "l"), " AS \"recordNumber\", COALESCE(NULLIF(listing_title(l, 'en'), ''), l.id) AS title, l.status, COALESCE(v.views, 0) AS views, COALESCE(v.visitors, 0) AS visitors, COALESCE(f.favourites, 0) AS favourites, COALESCE(t.threads, 0) AS threads, v.last_view AS \"lastViewedAt\""),
        from: "listings l LEFT JOIN (SELECT listing_id, SUM(view_count) AS views, COUNT(*) AS visitors, MAX(last_viewed_at) AS last_view FROM device_views GROUP BY listing_id) v ON v.listing_id = l.id LEFT JOIN (SELECT listing_id, COUNT(*) AS favourites FROM device_favorites GROUP BY listing_id) f ON f.listing_id = l.id LEFT JOIN (SELECT listing_id, COUNT(*) AS threads FROM listing_threads GROUP BY listing_id) t ON t.listing_id = l.id WHERE l.owner_id = $1",
        order: "COALESCE(v.views, 0) DESC, l.created_at DESC",
    },
    Section {
        key: "activityViewers",
        select: concat!("d.id AS \"deviceId\", d.platform, d.user_id AS \"userId\", ", user_name!("u"), " AS \"userName\", l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), l.id) AS title, v.view_count AS views, v.first_viewed_at AS \"firstViewedAt\", v.last_viewed_at AS \"lastViewedAt\""),
        from: "device_views v JOIN listings l ON l.id = v.listing_id JOIN devices d ON d.id = v.device_id LEFT JOIN identity_users u ON u.id = d.user_id WHERE l.owner_id = $1",
        order: "v.last_viewed_at DESC",
    },
    Section {
        key: "audit",
        select: concat!("a.id, a.action, a.actor_user_id AS \"actorId\", ", user_name!("u"), " AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\""),
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'owner' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];

