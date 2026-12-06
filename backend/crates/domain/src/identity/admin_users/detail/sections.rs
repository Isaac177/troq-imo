use crate::detail::Section;
use crate::record_number_sql as rn;

macro_rules! person {
    ($alias:literal) => {
        concat!("NULLIF(trim(concat_ws(' ', ", $alias, ".first_name, ", $alias, ".last_name)), '')")
    };
}

macro_rules! title {
    ($alias:literal) => {
        concat!("COALESCE(NULLIF(listing_title(", $alias, ", 'en'), ''), NULLIF(listing_title(", $alias, ", 'fr'), ''), ", $alias, ".id)")
    };
}

pub static SECTIONS: [Section; 35] = [
    Section {
        key: "memberships",
        select: "m.id, m.owner_id AS \"ownerId\", o.display_name AS \"ownerName\", m.is_primary AS \"isPrimary\", m.status, m.created_at AS \"createdAt\", m.removed_at AS \"removedAt\"",
        from: "owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = $1",
        order: "m.created_at DESC",
    },
    Section {
        key: "grants",
        select: "g.id, g.permission, g.scope_type AS \"scopeType\", g.owner_id AS \"ownerId\", o.display_name AS \"ownerName\", g.expires_at AS \"expiresAt\", g.created_at AS \"createdAt\"",
        from: "identity_grants g LEFT JOIN owners o ON o.id = g.owner_id WHERE g.user_id = $1",
        order: "g.created_at DESC",
    },
    Section {
        key: "overrides",
        select: "v.id, v.permission, v.effect, v.scope_type AS \"scopeType\", v.owner_id AS \"ownerId\", o.display_name AS \"ownerName\", v.created_at AS \"createdAt\"",
        from: "identity_member_overrides v LEFT JOIN owners o ON o.id = v.owner_id WHERE v.user_id = $1",
        order: "v.created_at DESC",
    },
    Section {
        key: "applications",
        select: concat!("a.id, ", rn!("J", "a"), " AS \"recordNumber\", a.display_name AS \"displayName\", a.kind, a.status, a.reason_code AS \"reasonCode\", a.submitted_at AS \"submittedAt\", a.decided_at AS \"decidedAt\""),
        from: "owner_applications a WHERE a.applicant_user_id = $1",
        order: "a.created_at DESC",
    },
    Section {
        key: "jobApplications",
        select: concat!("j.id, ", title!("l"), " AS title, j.status, j.cover_message AS message, j.created_at AS \"createdAt\""),
        from: "job_applications j JOIN listings l ON l.id = j.listing_id WHERE j.applicant_user_id = $1",
        order: "j.created_at DESC",
    },
    Section {
        key: "ownerPosts",
        select: concat!("l.id, ", rn!("A", "l"), " AS \"recordNumber\", ", title!("l"), " AS title, o.display_name AS \"ownerName\", l.owner_id AS \"ownerId\", l.status, (l.price_cdf / 100.0)::float8 AS \"priceCdf\", (l.price_usd / 100.0)::float8 AS \"priceUsd\", l.created_at AS \"createdAt\""),
        from: "listings l JOIN owners o ON o.id = l.owner_id JOIN owner_members m ON m.owner_id = l.owner_id AND m.status = 'ACTIVE' WHERE m.user_id = $1",
        order: "l.created_at DESC",
    },
    Section {
        key: "reservations",
        select: concat!("r.id, ", rn!("R", "r"), " AS \"recordNumber\", r.reference, r.state, p.\"nameEn\" AS property, r.\"totalAmount\" AS \"totalAmount\", r.\"createdAt\" AS \"createdAt\""),
        from: "stay_reservations r LEFT JOIN assets p ON p.id = r.\"propertyId\" WHERE r.\"guestUserId\" = $1",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "reviews",
        select: "v.id, v.rating, v.comment, v.status, v.\"createdAt\" AS \"createdAt\"",
        from: "stay_reviews v WHERE v.\"guestUserId\" = $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "conversations",
        select: concat!("c.id, ", rn!("H", "c"), " AS \"recordNumber\", c.kind, c.subject_type AS \"subjectType\", c.status, c.last_message_at AS \"lastMessageAt\", c.created_at AS \"createdAt\""),
        from: "chat_conversations c WHERE c.user_id = $1",
        order: "COALESCE(c.last_message_at, c.created_at) DESC",
    },
    Section {
        key: "messages",
        select: "m.id, m.conversation_id AS \"conversationId\", m.kind, left(m.body, 200) AS body, m.created_at AS \"createdAt\"",
        from: "chat_messages m WHERE m.sender_user_id = $1",
        order: "m.created_at DESC",
    },
    Section {
        key: "threads",
        select: concat!("t.id, ", title!("l"), " AS title, o.display_name AS \"ownerName\", t.owner_id AS \"ownerId\", t.created_at AS \"createdAt\", t.last_message_at AS \"lastMessageAt\""),
        from: "listing_threads t JOIN listings l ON l.id = t.listing_id JOIN owners o ON o.id = t.owner_id WHERE t.buyer_user_id = $1",
        order: "COALESCE(t.last_message_at, t.created_at) DESC",
    },
    Section {
        key: "postReportsFiled",
        select: concat!("r.id, ", title!("l"), " AS title, r.reason_code AS \"reasonCode\", r.note, r.status, r.created_at AS \"createdAt\""),
        from: "listing_reports r JOIN listings l ON l.id = r.listing_id WHERE r.reporter_user_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "chatReportsFiled",
        select: concat!("r.id, r.reason_code AS \"reasonCode\", r.note, r.status, r.reported_user_id AS \"reportedId\", ", person!("u"), " AS \"reportedName\", r.created_at AS \"createdAt\""),
        from: "chat_reports r LEFT JOIN identity_users u ON u.id = r.reported_user_id WHERE r.reporter_user_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "chatReportsReceived",
        select: concat!("r.id, r.reason_code AS \"reasonCode\", r.note, r.status, r.reporter_user_id AS \"reporterId\", ", person!("u"), " AS \"reporterName\", r.created_at AS \"createdAt\""),
        from: "chat_reports r LEFT JOIN identity_users u ON u.id = r.reporter_user_id WHERE r.reported_user_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "notifications",
        select: "n.id, n.type, COALESCE(n.title_en, n.title) AS title, n.category, n.priority, n.read_at AS \"readAt\", n.created_at AS \"createdAt\"",
        from: "notifications n WHERE n.user_id = $1 AND n.deleted_at IS NULL",
        order: "n.created_at DESC",
    },
    Section {
        key: "deliveries",
        select: "d.id, d.channel, d.state, d.attempts, d.last_error AS \"lastError\", d.created_at AS \"createdAt\", d.done_at AS \"doneAt\"",
        from: "notification_deliveries d WHERE d.user_id = $1",
        order: "d.created_at DESC",
    },
    Section {
        key: "activityDevices",
        select: "d.id, d.platform, d.app_version AS \"appVersion\", d.device_kind AS \"deviceKind\", d.locale, (d.push_token IS NOT NULL) AS \"push\", d.first_seen_at AS \"firstSeenAt\", d.last_seen_at AS \"lastSeenAt\", d.linked_at AS \"linkedAt\"",
        from: "devices d WHERE d.user_id = $1",
        order: "d.last_seen_at DESC",
    },
    Section {
        key: "activityViews",
        select: concat!("l.id AS \"listingId\", ", title!("l"), " AS title, d.platform, v.view_count AS views, v.first_viewed_at AS \"firstViewedAt\", v.last_viewed_at AS \"lastViewedAt\""),
        from: "device_views v JOIN devices d ON d.id = v.device_id JOIN listings l ON l.id = v.listing_id WHERE d.user_id = $1",
        order: "v.last_viewed_at DESC",
    },
    Section {
        key: "activityFavourites",
        select: concat!("l.id AS \"listingId\", ", title!("l"), " AS title, l.status, d.platform, f.created_at AS \"createdAt\""),
        from: "device_favorites f JOIN devices d ON d.id = f.device_id JOIN listings l ON l.id = f.listing_id WHERE d.user_id = $1",
        order: "f.created_at DESC",
    },
    Section {
        key: "activityFollowing",
        select: "o.id AS \"ownerId\", o.display_name AS \"ownerName\", f.created_at AS \"createdAt\"",
        from: "owner_followers f JOIN owners o ON o.id = f.owner_id WHERE f.user_id = $1",
        order: "f.created_at DESC",
    },
    Section {
        key: "activityReveals",
        select: concat!("c.id, l.id AS \"listingId\", ", title!("l"), " AS title, c.revealed_at AS \"revealedAt\""),
        from: "listing_contact_reveals c JOIN listings l ON l.id = c.listing_id WHERE c.user_id = $1",
        order: "c.revealed_at DESC",
    },
    Section {
        key: "activitySearches",
        select: "s.id, s.parameters AS filters, s.\"alertConsent\" AS alerts, s.\"createdAt\" AS \"createdAt\"",
        from: "stay_saved_searches s WHERE s.\"guestUserId\" = $1",
        order: "s.\"createdAt\" DESC",
    },
    Section {
        key: "activityLogins",
        select: "a.id, a.success, a.attempted_at AS \"attemptedAt\"",
        from: "identity_login_attempts a WHERE a.user_id = $1",
        order: "a.attempted_at DESC",
    },
    Section {
        key: "activitySessions",
        select: "s.id, s.created_at AS \"createdAt\", s.expires_at AS \"expiresAt\", s.revoked_at AS \"revokedAt\"",
        from: "identity_refresh_sessions s WHERE s.user_id = $1",
        order: "s.created_at DESC",
    },
    Section {
        key: "activityResumeViews",
        select: "v.id, v.resume_listing_id AS \"listingId\", v.viewed_at AS \"viewedAt\"",
        from: "resume_views v WHERE v.viewer_user_id = $1",
        order: "v.viewed_at DESC",
    },
    Section {
        key: "activityTimeline",
        select: concat!("e.id, e.kind, e.screen, e.query, l.id AS \"listingId\", ", title!("l"), " AS title, d.platform, e.occurred_at AS \"occurredAt\""),
        from: "activity_events e JOIN devices d ON d.id = e.device_id LEFT JOIN listings l ON e.target_type = 'listing' AND l.id = e.target_id WHERE d.user_id = $1",
        order: "e.occurred_at DESC",
    },
    Section {
        key: "activityScreens",
        select: "g.screen, g.views, g.visits, g.\"lastAt\" AS \"lastViewedAt\"",
        from: "(SELECT e.screen, COUNT(*) AS views, COUNT(DISTINCT e.session_id) AS visits, MAX(e.occurred_at) AS \"lastAt\" FROM activity_events e JOIN devices d ON d.id = e.device_id WHERE d.user_id = $1 AND e.screen IS NOT NULL GROUP BY e.screen) g",
        order: "g.views DESC, g.screen",
    },
    Section {
        key: "activityTerms",
        select: "g.term, g.searches, g.\"lastAt\" AS \"lastSearchedAt\"",
        from: "(SELECT lower(btrim(e.query)) AS term, COUNT(*) AS searches, MAX(e.occurred_at) AS \"lastAt\" FROM activity_events e JOIN devices d ON d.id = e.device_id WHERE d.user_id = $1 AND e.kind = 'search' AND e.query IS NOT NULL AND btrim(e.query) <> '' GROUP BY lower(btrim(e.query))) g",
        order: "g.searches DESC, g.term",
    },
    Section {
        key: "activityVisits",
        select: "s.id, s.platform, s.started_at AS \"startedAt\", s.last_event_at AS \"lastEventAt\", s.event_count AS events, s.screen_count AS screens, EXTRACT(EPOCH FROM (s.last_event_at - s.started_at))::bigint AS \"durationSeconds\"",
        from: "activity_sessions s JOIN devices d ON d.id = s.device_id WHERE d.user_id = $1",
        order: "s.last_event_at DESC",
    },
    Section {
        key: "audit",
        select: concat!("a.id, a.action, a.actor_user_id AS \"actorId\", ", person!("u"), " AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\""),
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'user' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
    Section {
        key: "auditActions",
        select: "a.id, a.action, a.resource_type AS \"resourceType\", a.resource_id AS \"resourceId\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a WHERE a.actor_user_id = $1",
        order: "a.created_at DESC",
    },
    Section {
        key: "statusHistory",
        select: "h.id, o.display_name AS \"ownerName\", h.status, h.reason_code AS \"reasonCode\", h.created_at AS \"createdAt\"",
        from: "owner_status_history h JOIN owners o ON o.id = h.owner_id WHERE h.actor_user_id = $1",
        order: "h.created_at DESC",
    },
    Section {
        key: "transfers",
        select: concat!("t.id, o.display_name AS \"ownerName\", t.owner_id AS \"ownerId\", t.status, ", person!("f"), " AS \"fromName\", ", person!("g"), " AS \"toName\", t.requested_at AS \"requestedAt\""),
        from: "owner_transfers t JOIN owners o ON o.id = t.owner_id LEFT JOIN identity_users f ON f.id = t.from_user_id LEFT JOIN identity_users g ON g.id = t.to_user_id WHERE t.from_user_id = $1 OR t.to_user_id = $1",
        order: "t.requested_at DESC",
    },
    Section {
        key: "agreements",
        select: "a.id, o.display_name AS \"ownerName\", a.version_id AS \"versionId\", a.accepted_at AS \"acceptedAt\"",
        from: "identity_agreement_acceptances a JOIN owners o ON o.id = a.owner_id WHERE a.accepted_by_user_id = $1",
        order: "a.accepted_at DESC",
    },
    Section {
        key: "invitations",
        select: "i.id, i.owner_id AS \"ownerId\", o.display_name AS \"ownerName\", i.email, i.status, i.invited_by AS \"invitedBy\", i.accepted_by AS \"acceptedBy\", i.created_at AS \"createdAt\"",
        from: "identity_invitations i JOIN owners o ON o.id = i.owner_id WHERE i.invited_by = $1 OR i.accepted_by = $1",
        order: "i.created_at DESC",
    },
];
