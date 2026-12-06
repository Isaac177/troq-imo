use crate::detail::Section;

pub static SECTIONS: [Section; 10] = [
    Section {
        key: "items",
        select: "i.id, ut.\"nameEn\" AS \"unitType\", pu.\"localCode\" AS unit, i.quantity, i.\"adultCount\" AS adults, i.\"childCount\" AS children, i.\"checkIn\" AS \"checkIn\", i.\"checkOut\" AS \"checkOut\", i.\"subtotalAmount\" AS subtotal",
        from: "stay_reservation_items i LEFT JOIN stay_unit_types ut ON ut.id = i.\"unitTypeId\" LEFT JOIN stay_physical_units pu ON pu.id = i.\"physicalUnitId\" WHERE i.\"reservationId\" = $1",
        order: "i.\"checkIn\"",
    },
    Section {
        key: "guests",
        select: "g.id, g.\"fullName\" AS name, g.role, g.\"contactPhone\" AS phone, g.\"contactEmail\" AS email, g.\"retainUntil\" AS \"retainUntil\", g.\"anonymizedAt\" AS \"anonymizedAt\"",
        from: "stay_reservation_guests g WHERE g.\"reservationItemId\" IN (SELECT i.id FROM stay_reservation_items i WHERE i.\"reservationId\" = $1)",
        order: "g.id",
    },
    Section {
        key: "messages",
        select: "m.id, m.\"senderRole\" AS role, m.\"senderUserId\" AS \"userId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"userName\", m.body, m.\"createdAt\" AS \"createdAt\"",
        from: "stay_reservation_messages m LEFT JOIN identity_users u ON u.id = m.\"senderUserId\" WHERE m.\"reservationId\" = $1",
        order: "m.\"createdAt\"",
    },
    Section {
        key: "amendments",
        select: "a.id, 'M' || CASE a.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(a.record_number::text, 5, '0') AS \"recordNumber\", a.state, a.\"originalVersion\" AS \"originalVersion\", a.\"deltaAmount\" AS \"deltaAmount\", a.\"expiresAt\" AS \"expiresAt\", a.\"createdAt\" AS \"createdAt\", a.\"respondedAt\" AS \"respondedAt\"",
        from: "stay_amendments a WHERE a.\"reservationId\" = $1",
        order: "a.\"createdAt\" DESC",
    },
    Section {
        key: "cases",
        select: "c.id, 'C' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0') AS \"recordNumber\", c.\"caseType\" AS \"caseType\", c.state, c.reason, c.\"claimAmount\" AS \"claimAmount\", c.\"createdAt\" AS \"createdAt\", c.\"closedAt\" AS \"closedAt\"",
        from: "stay_cases c WHERE c.\"reservationId\" = $1",
        order: "c.\"createdAt\" DESC",
    },
    Section {
        key: "reviews",
        select: "v.id, v.rating, v.comment, v.status, v.\"operatorReply\" AS reply, v.\"createdAt\" AS \"createdAt\"",
        from: "stay_reviews v WHERE v.\"reservationId\" = $1",
        order: "v.\"createdAt\" DESC",
    },
    Section {
        key: "assignments",
        select: "a.id, pu.\"localCode\" AS unit, a.\"startDate\" AS \"startDate\", a.\"endDate\" AS \"endDate\", a.reason, a.\"actorUserId\" AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.\"createdAt\" AS \"createdAt\", a.\"releasedAt\" AS \"releasedAt\"",
        from: "stay_unit_assignments a LEFT JOIN stay_physical_units pu ON pu.id = a.\"physicalUnitId\" LEFT JOIN identity_users u ON u.id = a.\"actorUserId\" WHERE a.\"reservationItemId\" IN (SELECT i.id FROM stay_reservation_items i WHERE i.\"reservationId\" = $1)",
        order: "a.\"createdAt\" DESC",
    },
    Section {
        key: "stayRecords",
        select: "r.id, pu.\"localCode\" AS unit, r.\"actualArrivalAt\" AS \"arrivedAt\", r.\"actualDepartureAt\" AS \"departedAt\", r.exceptions, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"authorizedByName\", r.\"authorizedByUserId\" AS \"authorizedById\"",
        from: "stay_records r LEFT JOIN stay_physical_units pu ON pu.id = r.\"physicalUnitId\" LEFT JOIN identity_users u ON u.id = r.\"authorizedByUserId\" WHERE r.\"reservationItemId\" IN (SELECT i.id FROM stay_reservation_items i WHERE i.\"reservationId\" = $1)",
        order: "r.\"createdAt\" DESC",
    },
    Section {
        key: "tasks",
        select: "t.id, 'Q' || CASE t.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(t.record_number::text, 5, '0') AS \"recordNumber\", t.\"taskType\" AS \"taskType\", t.state, t.priority, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"assigneeName\", t.\"assigneeUserId\" AS \"assigneeId\", t.\"createdAt\" AS \"createdAt\", t.\"completedAt\" AS \"completedAt\"",
        from: "stay_operations_tasks t LEFT JOIN identity_users u ON u.id = t.\"assigneeUserId\" WHERE t.\"reservationItemId\" IN (SELECT i.id FROM stay_reservation_items i WHERE i.\"reservationId\" = $1)",
        order: "t.\"createdAt\" DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type IN ('reservation') AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
