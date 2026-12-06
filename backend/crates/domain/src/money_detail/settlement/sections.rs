use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "items",
        select: "i.id, i.\"reservationId\" AS \"reservationId\", 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0') AS \"reservationNumber\", r.reference, i.\"rateBps\" AS \"rateBps\", i.\"baseAmount\" AS \"baseAmount\", i.\"commissionAmount\" AS \"commissionAmount\", i.\"earnedAt\" AS \"earnedAt\"",
        from: "stay_commission_batch_items i LEFT JOIN stay_reservations r ON r.id = i.\"reservationId\" WHERE i.\"batchId\" = $1",
        order: "i.\"earnedAt\", i.id",
    },
    Section {
        key: "ownerSettlements",
        select: "b.id, 'S' || CASE b.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(b.record_number::text, 5, '0') AS \"recordNumber\", b.\"periodFrom\" AS \"periodFrom\", b.\"periodTo\" AS \"periodTo\", b.\"reservationCount\" AS \"reservationCount\", b.\"commissionTotal\" AS \"commissionTotal\", b.state, b.\"createdAt\" AS \"createdAt\"",
        from: "stay_commission_batches b WHERE b.\"operatorId\" = (SELECT \"operatorId\" FROM stay_commission_batches WHERE id = $1) AND b.id <> $1",
        order: "b.\"createdAt\" DESC, b.id",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'commission_batch' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
