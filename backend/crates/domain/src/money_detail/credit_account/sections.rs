use crate::detail::Section;

pub static SECTIONS: [Section; 5] = [
    Section {
        key: "entries",
        select: "e.id, 'L' || CASE e.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(e.record_number::text, 5, '0') AS \"recordNumber\", e.\"entryType\" AS \"entryType\", e.amount, e.\"balanceAfter\" AS \"balanceAfter\", e.\"reservationId\" AS \"reservationId\", 'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0') AS \"reservationNumber\", e.\"reasonCode\" AS \"reasonCode\", e.\"paymentRef\" AS \"paymentRef\", e.note, e.\"createdAt\" AS \"createdAt\"",
        from: "stay_credit_entries e LEFT JOIN stay_reservations r ON r.id = e.\"reservationId\" WHERE e.\"operatorId\" = $1",
        order: "e.\"createdAt\" DESC, e.id DESC",
    },
    Section {
        key: "topups",
        select: "t.id, t.reference, t.amount, t.currency, t.charged_amount AS \"chargedAmount\", t.provider, t.phone, t.state, t.reason, t.\"createdAt\" AS \"createdAt\", t.\"settledAt\" AS \"settledAt\"",
        from: "stay_credit_topups t WHERE t.\"operatorId\" = $1",
        order: "t.\"createdAt\" DESC, t.id",
    },
    Section {
        key: "rates",
        select: "r.id, r.\"rateBps\" AS \"rateBps\", r.\"effectiveFrom\" AS \"effectiveFrom\", r.\"reasonCode\" AS \"reasonCode\", r.note, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"changedByName\", r.\"changedByUserId\" AS \"changedById\"",
        from: "stay_operator_commission_rates r LEFT JOIN identity_users u ON u.id = r.\"changedByUserId\" WHERE r.\"operatorId\" = $1",
        order: "r.\"effectiveFrom\" DESC, r.id",
    },
    Section {
        key: "settlements",
        select: "b.id, 'S' || CASE b.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(b.record_number::text, 5, '0') AS \"recordNumber\", b.\"periodFrom\" AS \"periodFrom\", b.\"periodTo\" AS \"periodTo\", b.\"reservationCount\" AS \"reservationCount\", b.\"commissionTotal\" AS \"commissionTotal\", b.state, b.\"createdAt\" AS \"createdAt\"",
        from: "stay_commission_batches b WHERE b.\"operatorId\" = $1",
        order: "b.\"createdAt\" DESC, b.id",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'operator' AND a.resource_id = $1 AND (a.action LIKE 'credit.%' OR a.action LIKE 'commission.%')",
        order: "a.created_at DESC",
    },
];
