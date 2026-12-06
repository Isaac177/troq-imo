use crate::detail::Section;

pub static SECTIONS: [Section; 6] = [
    Section {
        key: "evidence",
        select: "e.id, e.\"fileName\" AS \"fileName\", e.\"mimeType\" AS \"mimeType\", e.\"sizeBytes\" AS \"sizeBytes\", e.\"addedByUserId\" AS \"addedById\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"addedByName\", e.\"createdAt\" AS \"createdAt\"",
        from: "stay_case_evidence e LEFT JOIN identity_users u ON u.id = e.\"addedByUserId\" WHERE e.\"caseId\" = $1",
        order: "e.\"createdAt\" DESC",
    },
    Section {
        key: "statements",
        select: "s.id, 'E' || CASE s.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(s.record_number::text, 5, '0') AS \"recordNumber\", s.party, s.body, s.\"recordedByUserId\" AS \"recordedById\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"recordedByName\", s.\"createdAt\" AS \"createdAt\"",
        from: "stay_claim_statements s LEFT JOIN identity_users u ON u.id = s.\"recordedByUserId\" WHERE s.\"caseId\" = $1",
        order: "s.\"createdAt\"",
    },
    Section {
        key: "decisions",
        select: "d.decision, d.\"approvedAmount\" AS \"approvedAmount\", d.\"reasonCode\" AS \"reasonCode\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"decidedByName\", d.\"decidedByUserId\" AS \"decidedById\", d.\"decidedAt\" AS \"decidedAt\", d.\"payoutState\" AS \"payoutState\", d.\"payoutRef\" AS \"payoutRef\", d.\"payoutUpdatedAt\" AS \"payoutUpdatedAt\"",
        from: "stay_claim_decisions d LEFT JOIN identity_users u ON u.id = d.\"decidedByUserId\" WHERE d.\"caseId\" = $1",
        order: "d.\"decidedAt\" DESC",
    },
    Section {
        key: "messages",
        select: "m.id, m.\"senderRole\" AS role, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"userName\", m.\"senderUserId\" AS \"userId\", m.body, m.\"createdAt\" AS \"createdAt\"",
        from: "stay_reservation_messages m LEFT JOIN identity_users u ON u.id = m.\"senderUserId\" WHERE m.\"reservationId\" = (SELECT \"reservationId\" FROM stay_cases WHERE id = $1)",
        order: "m.\"createdAt\"",
    },
    Section {
        key: "siblingCases",
        select: "c.id, 'C' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0') AS \"recordNumber\", c.\"caseType\" AS \"caseType\", c.state, c.\"claimAmount\" AS \"claimAmount\", c.\"createdAt\" AS \"createdAt\"",
        from: "stay_cases c WHERE c.\"reservationId\" = (SELECT \"reservationId\" FROM stay_cases WHERE id = $1) AND c.id <> $1",
        order: "c.\"createdAt\" DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type IN ('case') AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
