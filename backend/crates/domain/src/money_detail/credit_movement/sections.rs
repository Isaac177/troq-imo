use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "source",
        select: "p.id, 'X' || CASE p.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(p.record_number::text, 5, '0') AS \"recordNumber\", p.credits, p.status, p.currency, p.charged_amount AS \"chargedAmount\", p.provider, p.created_at AS \"createdAt\"",
        from: "agent_credit_purchases p WHERE p.ledger_id = $1",
        order: "p.created_at DESC",
    },
    Section {
        key: "ownerMovements",
        select: "x.id, 'L' || CASE x.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(x.record_number::text, 5, '0') AS \"recordNumber\", x.reason, x.credits, x.amount_cdf AS \"amountCdf\", x.note, x.created_at AS \"createdAt\"",
        from: "agent_credit_ledger x WHERE x.owner_id = (SELECT owner_id FROM agent_credit_ledger WHERE id = $1) AND x.id <> $1",
        order: "x.created_at DESC, x.id",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'agent_credit_ledger' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
