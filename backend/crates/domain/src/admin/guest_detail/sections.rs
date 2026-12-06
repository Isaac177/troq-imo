use crate::detail::Section;

pub static SECTIONS: [Section; 11] = [
    Section {
        key: "reservations",
        select: "r.id, 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0') AS \"recordNumber\", r.reference, r.state, p.\"nameEn\" AS property, r.\"totalAmount\" AS \"totalAmount\", r.\"createdAt\" AS \"createdAt\"",
        from: "stay_reservations r LEFT JOIN assets p ON p.id = r.\"propertyId\" WHERE r.\"guestUserId\" = $1",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "payments",
        select: "r.id, 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0') AS \"recordNumber\", r.reference, r.\"paymentRef\" AS \"paymentRef\", r.state, r.\"totalAmount\" AS \"totalAmount\", r.\"cancellationChargeAmount\" AS \"cancellationCharge\", r.\"createdAt\" AS \"createdAt\"",
        from: "stay_reservations r WHERE r.\"guestUserId\" = $1 AND r.\"paymentRef\" IS NOT NULL",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "reviews",
        select: "v.id, v.rating, v.comment, v.status, v.\"operatorReply\" AS reply, p.\"nameEn\" AS property, v.\"createdAt\" AS \"createdAt\"",
        from: "stay_reviews v LEFT JOIN assets p ON p.id = v.\"propertyId\" WHERE v.\"guestUserId\" = $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "cases",
        select: "c.id, 'C' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0') AS \"recordNumber\", c.\"caseType\" AS \"caseType\", c.state, c.reason, c.\"claimAmount\" AS \"claimAmount\", c.\"createdAt\" AS \"createdAt\", c.\"closedAt\" AS \"closedAt\"",
        from: "stay_cases c JOIN stay_reservations r ON r.id = c.\"reservationId\" WHERE r.\"guestUserId\" = $1",
        order: "c.\"createdAt\" DESC",
    },
    Section {
        key: "messages",
        select: "m.id, r.reference, m.\"senderRole\" AS role, left(m.body, 240) AS body, m.\"createdAt\" AS \"createdAt\"",
        from: "stay_reservation_messages m JOIN stay_reservations r ON r.id = m.\"reservationId\" WHERE m.\"senderUserId\" = $1",
        order: "m.\"createdAt\" DESC",
    },
    Section {
        key: "favourites",
        select: "l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, l.status, d.platform, f.created_at AS \"createdAt\"",
        from: "device_favorites f JOIN devices d ON d.id = f.device_id JOIN listings l ON l.id = f.listing_id WHERE d.user_id = $1",
        order: "f.created_at DESC",
    },
    Section {
        key: "views",
        select: "l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, d.platform, v.view_count AS views, v.first_viewed_at AS \"firstViewedAt\", v.last_viewed_at AS \"lastViewedAt\"",
        from: "device_views v JOIN devices d ON d.id = v.device_id JOIN listings l ON l.id = v.listing_id WHERE d.user_id = $1",
        order: "v.last_viewed_at DESC",
    },
    Section {
        key: "reports",
        select: "r.id, l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, r.reason_code AS \"reasonCode\", r.note, r.status, r.resolution_note AS resolution, r.created_at AS \"createdAt\"",
        from: "listing_reports r JOIN listings l ON l.id = r.listing_id WHERE r.reporter_user_id = $1",
        order: "r.created_at DESC",
    },
    Section {
        key: "searches",
        select: "s.id, s.parameters AS filters, s.\"alertConsent\" AS alerts, s.\"createdAt\" AS \"createdAt\"",
        from: "stay_saved_searches s WHERE s.\"guestUserId\" = $1",
        order: "s.\"createdAt\" DESC",
    },
    Section {
        key: "activityTimeline",
        select: "e.id, e.kind, e.screen, e.query, l.id AS \"listingId\", COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id) AS title, d.platform, e.occurred_at AS \"occurredAt\"",
        from: "activity_events e JOIN devices d ON d.id = e.device_id LEFT JOIN listings l ON e.target_type = 'listing' AND l.id = e.target_id WHERE d.user_id = $1",
        order: "e.occurred_at DESC",
    },
    Section {
        key: "activityVisits",
        select: "s.id, s.platform, s.started_at AS \"startedAt\", s.last_event_at AS \"lastEventAt\", s.event_count AS events, s.screen_count AS screens, EXTRACT(EPOCH FROM (s.last_event_at - s.started_at))::bigint AS \"durationSeconds\"",
        from: "activity_sessions s JOIN devices d ON d.id = s.device_id WHERE d.user_id = $1",
        order: "s.last_event_at DESC",
    },
];
