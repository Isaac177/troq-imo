use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "ledger",
        select: "l.id, 'L' || CASE l.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(l.record_number::text, 5, '0') AS \"recordNumber\", l.reason, l.credits, l.amount_cdf AS \"amountCdf\", l.note, l.created_at AS \"createdAt\"",
        from: "agent_credit_ledger l WHERE l.id = (SELECT ledger_id FROM agent_credit_purchases WHERE id = $1)",
        order: "l.created_at DESC",
    },
    Section {
        key: "ownerPurchases",
        select: "x.id, 'X' || CASE x.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(x.record_number::text, 5, '0') AS \"recordNumber\", x.credits, x.status, x.currency, x.charged_amount AS \"chargedAmount\", x.provider, x.created_at AS \"createdAt\"",
        from: "agent_credit_purchases x WHERE x.owner_id = (SELECT owner_id FROM agent_credit_purchases WHERE id = $1) AND x.id <> $1",
        order: "x.created_at DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'agent_credit_purchase' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
