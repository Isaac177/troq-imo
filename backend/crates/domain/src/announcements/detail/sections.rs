use crate::detail::Section;
use crate::{person_sql as person, record_number_sql as rn};

pub static SECTIONS: [Section; 17] = [
    Section {
        key: "translations",
        select: "t.locale, t.title, left(t.description, 240) AS description, t.origin, t.reviewed_at AS \"reviewedAt\", t.created_at AS \"createdAt\", t.updated_at AS \"updatedAt\"",
        from: "listing_translations t WHERE t.listing_id = $1",
        order: "t.locale",
    },
    Section {
        key: "media",
        select: "m.id, m.position, m.is_cover AS \"isCover\", m.file_name AS \"fileName\", m.mime_type AS \"mimeType\", m.size_bytes AS \"sizeBytes\", m.width, m.height, m.status, m.processing_status AS \"processing\", m.created_at AS \"createdAt\"",
        from: "listing_media m WHERE m.listing_id = $1",
        order: "m.position",
    },
    Section {
        key: "revisions",
        select: concat!("r.id, ", rn!("V", "r"), " AS \"recordNumber\", r.status, (r.price_cdf / 100.0)::float8 AS \"priceCdf\", (r.price_usd / 100.0)::float8 AS \"priceUsd\", r.listing_type AS \"listingType\", ", person!("p"), " AS \"proposedByName\", r.proposed_by_user_id AS \"proposedById\", ", person!("d"), " AS \"decidedByName\", r.decided_by_user_id AS \"decidedById\", r.decision_reason_code AS \"reasonCode\", r.submitted_at AS \"submittedAt\", r.decided_at AS \"decidedAt\", r.created_at AS \"createdAt\""),
        from: "listing_revisions r LEFT JOIN identity_users p ON p.id = r.proposed_by_user_id LEFT JOIN identity_users d ON d.id = r.decided_by_user_id WHERE r.listing_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "checks",
        select: "c.id, c.outcome, c.flags, c.run_at AS \"runAt\"",
        from: "moderation_checks c WHERE c.listing_id = $1",
        order: "c.run_at DESC",
    },
    Section {
        key: "reports",
        select: concat!("r.id, r.reporter_user_id AS \"reporterId\", ", person!("u"), " AS \"reporterName\", r.reason_code AS \"reasonCode\", r.note, r.status, r.resolution_note AS resolution, ", person!("v"), " AS \"resolvedByName\", r.resolved_by AS \"resolvedById\", r.created_at AS \"createdAt\", r.resolved_at AS \"resolvedAt\""),
        from: "listing_reports r LEFT JOIN identity_users u ON u.id = r.reporter_user_id LEFT JOIN identity_users v ON v.id = r.resolved_by WHERE r.listing_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "threads",
        select: concat!("t.id, t.buyer_user_id AS \"buyerId\", ", person!("u"), " AS \"buyerName\", (SELECT COUNT(*) FROM listing_messages m WHERE m.thread_id = t.id) AS messages, t.created_at AS \"createdAt\", t.last_message_at AS \"lastMessageAt\""),
        from: "listing_threads t LEFT JOIN identity_users u ON u.id = t.buyer_user_id WHERE t.listing_id = $1",
        order: "COALESCE(t.last_message_at, t.created_at) DESC",
    },
    Section {
        key: "messages",
        select: concat!("m.id, m.sender_role AS role, m.sender_user_id AS \"senderId\", ", person!("u"), " AS \"senderName\", left(m.body, 240) AS body, m.created_at AS \"createdAt\", m.read_at AS \"readAt\""),
        from: "listing_messages m JOIN listing_threads t ON t.id = m.thread_id LEFT JOIN identity_users u ON u.id = m.sender_user_id WHERE t.listing_id = $1",
        order: "m.created_at DESC",
    },
    Section {
        key: "reveals",
        select: concat!("c.id, c.user_id AS \"userId\", ", person!("u"), " AS \"userName\", c.revealed_at AS \"revealedAt\""),
        from: "listing_contact_reveals c LEFT JOIN identity_users u ON u.id = c.user_id WHERE c.listing_id = $1",
        order: "c.revealed_at DESC",
    },
    Section {
        key: "promotions",
        select: "p.id, p.promotion_type AS type, p.status, p.price_paid_cdf AS \"pricePaid\", p.starts_at AS \"startsAt\", p.ends_at AS \"endsAt\", p.created_at AS \"createdAt\"",
        from: "listing_promotions p WHERE p.listing_id = $1",
        order: "p.starts_at DESC",
    },
    Section {
        key: "applications",
        select: concat!("j.id, j.applicant_user_id AS \"applicantId\", ", person!("u"), " AS \"applicantName\", j.status, j.cover_message AS message, j.created_at AS \"createdAt\""),
        from: "job_applications j LEFT JOIN identity_users u ON u.id = j.applicant_user_id WHERE j.listing_id = $1",
        order: "j.created_at DESC",
    },
    Section {
        key: "activityViewers",
        select: concat!("d.id AS \"deviceId\", d.platform, d.app_version AS \"appVersion\", d.user_id AS \"userId\", ", person!("u"), " AS \"userName\", v.view_count AS views, v.first_viewed_at AS \"firstViewedAt\", v.last_viewed_at AS \"lastViewedAt\""),
        from: "device_views v JOIN devices d ON d.id = v.device_id LEFT JOIN identity_users u ON u.id = d.user_id WHERE v.listing_id = $1",
        order: "v.last_viewed_at DESC",
    },
    Section {
        key: "activityFavourites",
        select: concat!("d.id AS \"deviceId\", d.platform, d.user_id AS \"userId\", ", person!("u"), " AS \"userName\", f.created_at AS \"createdAt\""),
        from: "device_favorites f JOIN devices d ON d.id = f.device_id LEFT JOIN identity_users u ON u.id = d.user_id WHERE f.listing_id = $1",
        order: "f.created_at DESC",
    },
    Section {
        key: "activityDaily",
        select: "e.day, e.event_type AS event, e.event_count AS count, e.unique_visitors AS visitors, e.device_mobile AS mobile, e.device_desktop AS desktop, e.source_search AS search, e.source_direct AS direct, e.source_share AS share, e.clicked_count AS clicks",
        from: "listing_engagement_daily e WHERE e.listing_id = $1",
        order: "e.day DESC, e.event_type",
    },
    Section {
        key: "trustEvents",
        select: "e.id, e.kind, e.reason_code AS \"reasonCode\", e.note, e.level, e.created_at AS \"createdAt\"",
        from: "seller_trust_events e WHERE e.listing_id = $1",
        order: "e.created_at DESC",
    },
    Section {
        key: "activityEvents",
        select: concat!("e.id, e.kind, d.platform, e.screen, u.id AS \"userId\", ", person!("u"), " AS \"userName\", e.occurred_at AS \"occurredAt\""),
        from: "activity_events e JOIN devices d ON d.id = e.device_id LEFT JOIN identity_users u ON u.id = d.user_id WHERE e.target_type = 'listing' AND e.target_id = $1",
        order: "e.occurred_at DESC",
    },
    Section {
        key: "audit",
        select: concat!("a.id, a.action, a.actor_user_id AS \"actorId\", ", person!("u"), " AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\""),
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type IN ('offer', 'listing', 'post') AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
    Section {
        key: "attributes",
        select: "i.attribute_key AS attribute, i.value_text AS \"valueText\", i.value_number AS \"valueNumber\", i.value_bool AS \"valueBool\", i.status",
        from: "listing_attribute_index i WHERE i.listing_id = $1",
        order: "i.attribute_key",
    },
];
