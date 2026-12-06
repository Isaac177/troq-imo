use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "guestReviews",
        select: "v.id, v.rating, v.comment, v.status, p.\"nameEn\" AS property, v.\"createdAt\" AS \"createdAt\"",
        from: "stay_reviews v LEFT JOIN assets p ON p.id = v.\"propertyId\" WHERE v.\"guestUserId\" = (SELECT \"guestUserId\" FROM stay_reviews WHERE id = $1) AND v.id <> $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "propertyReviews",
        select: "v.id, v.rating, v.comment, v.status, NULLIF(trim(concat_ws(' ', g.first_name, g.last_name)), '') AS \"guestName\", v.\"guestUserId\" AS \"guestId\", v.\"createdAt\" AS \"createdAt\"",
        from: "stay_reviews v LEFT JOIN identity_users g ON g.id = v.\"guestUserId\" WHERE v.\"propertyId\" = (SELECT \"propertyId\" FROM stay_reviews WHERE id = $1) AND v.id <> $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type IN ('review','stay_review') AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
