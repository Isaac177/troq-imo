use crate::detail::Section;
use crate::{person_sql as person, record_number_sql as rn, title_sql as title};

pub static SECTIONS: [Section; 18] = [
    Section {
        key: "photos",
        select: concat!("m.id, m.\"fileName\" AS \"fileName\", m.status, m.\"isCover\" AS \"isCover\", m.\"sortOrder\" AS position, m.\"mimeType\" AS \"mimeType\", m.\"sizeBytes\" AS \"sizeBytes\", m.\"rejectionReason\" AS \"rejectionReason\", ", person!("u"), " AS \"addedByName\", m.\"addedByUserId\" AS \"addedById\", m.\"createdAt\" AS \"createdAt\""),
        from: "stay_property_media m LEFT JOIN identity_users u ON u.id = m.\"addedByUserId\" WHERE m.\"propertyId\" = $1",
        order: "m.\"sortOrder\", m.\"createdAt\"",
    },
    Section {
        key: "unitTypes",
        select: "t.id, t.\"nameEn\" AS name, t.\"inventoryModel\" AS model, t.\"categoryCode\" AS category, t.\"maxAdults\" AS adults, t.\"maxChildren\" AS children, t.\"bedroomCount\" AS bedrooms, t.\"bedCount\" AS beds, t.\"bathroomCount\" AS bathrooms, t.status, t.\"createdAt\" AS \"createdAt\"",
        from: "stay_unit_types t WHERE t.\"propertyId\" = $1",
        order: "t.\"createdAt\"",
    },
    Section {
        key: "units",
        select: "u.id, u.\"localCode\" AS code, t.\"nameEn\" AS \"unitType\", u.status, u.\"createdAt\" AS \"createdAt\", u.\"retiredAt\" AS \"retiredAt\"",
        from: "stay_physical_units u JOIN stay_unit_types t ON t.id = u.\"unitTypeId\" WHERE u.\"propertyId\" = $1",
        order: "t.\"nameEn\", u.\"localCode\"",
    },
    Section {
        key: "pools",
        select: "p.id, t.\"nameEn\" AS \"unitType\", p.\"sellableQuantity\" AS quantity, p.\"defaultNightlyCapacity\" AS capacity, p.\"createdAt\" AS \"createdAt\"",
        from: "stay_inventory_pools p JOIN stay_unit_types t ON t.id = p.\"unitTypeId\" WHERE p.\"propertyId\" = $1",
        order: "t.\"nameEn\"",
    },
    Section {
        key: "ratePlans",
        select: "r.id, t.\"nameEn\" AS \"unitType\", r.\"occupancyBasis\" AS basis, r.\"mealPlan\" AS meals, r.\"bookingMode\" AS \"bookingMode\", r.status, r.\"childNightlyAmount\" AS \"childAmount\", r.\"createdAt\" AS \"createdAt\"",
        from: "stay_rate_plans r JOIN stay_unit_types t ON t.id = r.\"unitTypeId\" WHERE r.\"propertyId\" = $1",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "restrictions",
        select: "r.id, r.kind, r.basis, r.\"startDate\" AS \"startDate\", r.\"endDate\" AS \"endDate\", r.value, r.\"createdAt\" AS \"createdAt\", r.\"removedAt\" AS \"removedAt\"",
        from: "stay_restrictions r WHERE r.\"propertyId\" = $1",
        order: "r.\"startDate\" DESC",
    },
    Section {
        key: "blocks",
        select: concat!("b.id, b.\"startDate\" AS \"startDate\", b.\"endDate\" AS \"endDate\", b.reason, b.origin, b.\"conflictDisposition\" AS disposition, ", person!("u"), " AS \"actorName\", b.\"actorUserId\" AS \"actorId\", b.\"createdAt\" AS \"createdAt\", b.\"removedAt\" AS \"removedAt\""),
        from: "stay_availability_blocks b LEFT JOIN identity_users u ON u.id = b.\"actorUserId\" WHERE b.\"propertyId\" = $1",
        order: "b.\"startDate\" DESC",
    },
    Section {
        key: "revisions",
        select: concat!("r.id, r.\"revisionNumber\" AS number, r.\"reviewStatus\" AS \"reviewStatus\", r.\"reviewReasons\" AS reasons, ", person!("s"), " AS \"submittedByName\", r.\"submittedByUserId\" AS \"submittedById\", r.\"submittedAt\" AS \"submittedAt\", ", person!("v"), " AS \"reviewedByName\", r.\"reviewedByUserId\" AS \"reviewedById\", r.\"reviewedAt\" AS \"reviewedAt\", r.\"createdAt\" AS \"createdAt\""),
        from: "stay_property_revisions r LEFT JOIN identity_users s ON s.id = r.\"submittedByUserId\" LEFT JOIN identity_users v ON v.id = r.\"reviewedByUserId\" WHERE r.\"propertyId\" = $1",
        order: "r.\"revisionNumber\" DESC",
    },
    Section {
        key: "posts",
        select: concat!("l.id, ", rn!("A", "l"), " AS \"recordNumber\", ", title!("l"), " AS title, l.status, l.listing_type AS \"listingType\", (l.price_cdf / 100.0)::float8 AS \"priceCdf\", (l.price_usd / 100.0)::float8 AS \"priceUsd\", l.published_at AS \"publishedAt\", l.expires_at AS \"expiresAt\", l.created_at AS \"createdAt\""),
        from: "listings l WHERE l.property_id = $1",
        order: "l.created_at DESC",
    },
    Section {
        key: "reservations",
        select: concat!("r.id, ", rn!("R", "r"), " AS \"recordNumber\", r.reference, r.state, r.\"guestUserId\" AS \"guestId\", ", person!("g"), " AS \"guestName\", r.\"totalAmount\" AS \"totalAmount\", r.\"commissionAmount\" AS \"commissionAmount\", r.\"createdAt\" AS \"createdAt\""),
        from: "stay_reservations r LEFT JOIN identity_users g ON g.id = r.\"guestUserId\" WHERE r.\"propertyId\" = $1",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "reviews",
        select: concat!("v.id, v.rating, v.comment, v.status, v.\"operatorReply\" AS reply, v.\"guestUserId\" AS \"guestId\", ", person!("g"), " AS \"guestName\", v.\"createdAt\" AS \"createdAt\""),
        from: "stay_reviews v LEFT JOIN identity_users g ON g.id = v.\"guestUserId\" WHERE v.\"propertyId\" = $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "cases",
        select: concat!("c.id, ", rn!("C", "c"), " AS \"recordNumber\", c.\"caseType\" AS \"caseType\", c.reason, c.state, c.\"claimAmount\" AS \"claimAmount\", c.\"createdAt\" AS \"createdAt\""),
        from: "stay_cases c JOIN stay_reservations r ON r.id = c.\"reservationId\" WHERE r.\"propertyId\" = $1",
        order: "c.\"createdAt\" DESC",
    },
    Section {
        key: "wishlists",
        select: "w.\"wishlistId\" AS wishlist, w.\"addedAt\" AS \"addedAt\"",
        from: "stay_wishlist_items w WHERE w.\"propertyId\" = $1",
        order: "w.\"addedAt\" DESC",
    },
    Section {
        key: "activityPosts",
        select: concat!("l.id, ", rn!("A", "l"), " AS \"recordNumber\", ", title!("l"), " AS title, l.status, COALESCE(v.views, 0) AS views, COALESCE(v.visitors, 0) AS visitors, COALESCE(f.favourites, 0) AS favourites, COALESCE(t.threads, 0) AS threads, v.last_view AS \"lastViewedAt\""),
        from: "listings l LEFT JOIN (SELECT listing_id, SUM(view_count) AS views, COUNT(*) AS visitors, MAX(last_viewed_at) AS last_view FROM device_views GROUP BY listing_id) v ON v.listing_id = l.id LEFT JOIN (SELECT listing_id, COUNT(*) AS favourites FROM device_favorites GROUP BY listing_id) f ON f.listing_id = l.id LEFT JOIN (SELECT listing_id, COUNT(*) AS threads FROM listing_threads GROUP BY listing_id) t ON t.listing_id = l.id WHERE l.property_id = $1",
        order: "COALESCE(v.views, 0) DESC, l.created_at DESC",
    },
    Section {
        key: "activityViewers",
        select: concat!("d.platform, d.user_id AS \"userId\", ", person!("u"), " AS \"userName\", ", title!("l"), " AS title, v.view_count AS views, v.first_viewed_at AS \"firstViewedAt\", v.last_viewed_at AS \"lastViewedAt\""),
        from: "device_views v JOIN listings l ON l.id = v.listing_id JOIN devices d ON d.id = v.device_id LEFT JOIN identity_users u ON u.id = d.user_id WHERE l.property_id = $1",
        order: "v.last_viewed_at DESC",
    },
    Section {
        key: "activityFavourites",
        select: concat!("d.platform, d.user_id AS \"userId\", ", person!("u"), " AS \"userName\", ", title!("l"), " AS title, f.created_at AS \"createdAt\""),
        from: "device_favorites f JOIN listings l ON l.id = f.listing_id JOIN devices d ON d.id = f.device_id LEFT JOIN identity_users u ON u.id = d.user_id WHERE l.property_id = $1",
        order: "f.created_at DESC",
    },
    Section {
        key: "trustEvents",
        select: "e.id, e.kind, e.reason_code AS \"reasonCode\", e.note, e.level, e.created_at AS \"createdAt\"",
        from: "seller_trust_events e JOIN listings l ON l.id = e.listing_id WHERE l.property_id = $1",
        order: "e.created_at DESC",
    },
    Section {
        key: "audit",
        select: concat!("a.id, a.action, a.actor_user_id AS \"actorId\", ", person!("u"), " AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\""),
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type IN ('property', 'property_revision') AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
