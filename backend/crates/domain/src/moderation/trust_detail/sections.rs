use crate::detail::Section;

pub static SECTIONS: [Section; 7] = [
    Section {
        key: "strikes",
        select: "e.id, e.reason_code AS \"reasonCode\", e.note, l.id AS \"listingId\", e.expires_at AS \"expiresAt\", e.revoked_at AS \"revokedAt\", NULLIF(trim(concat_ws(' ', rv.first_name, rv.last_name)), '') AS \"revokedByName\", e.revoked_by AS \"revokedById\", NULLIF(trim(concat_ws(' ', cb.first_name, cb.last_name)), '') AS \"createdByName\", e.created_by AS \"createdById\", e.created_at AS \"createdAt\"",
        from: "seller_trust_events e LEFT JOIN listings l ON l.id = e.listing_id LEFT JOIN identity_users rv ON rv.id = e.revoked_by LEFT JOIN identity_users cb ON cb.id = e.created_by WHERE e.owner_id = $1 AND e.kind = 'STRIKE'",
        order: "e.created_at DESC",
    },
    Section {
        key: "verifications",
        select: "e.id, e.level, e.note, e.created_by AS \"createdById\", NULLIF(trim(concat_ws(' ', cb.first_name, cb.last_name)), '') AS \"createdByName\", e.created_at AS \"createdAt\"",
        from: "seller_trust_events e LEFT JOIN identity_users cb ON cb.id = e.created_by WHERE e.owner_id = $1 AND e.kind = 'VERIFICATION'",
        order: "e.created_at DESC",
    },
    Section {
        key: "events",
        select: "e.id, e.kind, e.reason_code AS \"reasonCode\", e.level, e.note, e.created_by AS \"createdById\", NULLIF(trim(concat_ws(' ', cb.first_name, cb.last_name)), '') AS \"createdByName\", e.created_at AS \"createdAt\"",
        from: "seller_trust_events e LEFT JOIN identity_users cb ON cb.id = e.created_by WHERE e.owner_id = $1",
        order: "e.created_at DESC",
    },
    Section {
        key: "posts",
        select: "l.id, 'A' || CASE l.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(l.record_number::text, 5, '0') AS \"recordNumber\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, l.status, l.listing_type AS \"listingType\", (SELECT COUNT(*) FROM listing_reports r WHERE r.listing_id = l.id) AS reports, (SELECT COUNT(*) FROM moderation_checks c WHERE c.listing_id = l.id AND c.outcome <> 'PASS') AS flagged, l.created_at AS \"createdAt\", l.deleted_at AS \"deletedAt\"",
        from: "listings l WHERE l.owner_id = $1",
        order: "l.created_at DESC",
    },
    Section {
        key: "reportsAgainst",
        select: "r.id, l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, r.reporter_user_id AS \"reporterId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"reporterName\", r.reason_code AS \"reasonCode\", r.note, r.status, r.resolution_note AS resolution, r.created_at AS \"createdAt\", r.resolved_at AS \"resolvedAt\"",
        from: "listing_reports r JOIN listings l ON l.id = r.listing_id LEFT JOIN identity_users u ON u.id = r.reporter_user_id WHERE l.owner_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "outcomes",
        select: "c.id, l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, c.outcome, c.flags, c.run_at AS \"runAt\"",
        from: "moderation_checks c JOIN listings l ON l.id = c.listing_id WHERE c.owner_id = $1",
        order: "c.run_at DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'owner' AND a.resource_id = $1 AND a.action LIKE 'trust.%'",
        order: "a.created_at DESC",
    },
];
