use domain::detail::Section;

pub static SECTIONS: [Section; 5] = [
    Section {
        key: "ledger",
        select: "l.id, 'L' || CASE l.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(l.record_number::text, 5, '0') AS \"recordNumber\", l.reason, l.credits, l.amount_cdf AS \"amountCdf\", SUM(l.amount_cdf) OVER (ORDER BY l.created_at, l.id)::bigint AS \"balanceAfter\", l.note, l.created_at AS \"createdAt\"",
        from: "agent_credit_ledger l WHERE l.owner_id = $1",
        order: "l.created_at DESC, l.id",
    },
    Section {
        key: "tasks",
        select: "t.id, t.status, t.kind, t.model, t.credits, t.cost_cdf AS \"costCdf\", t.input_tokens AS \"inputTokens\", t.output_tokens AS \"outputTokens\", t.step_count AS \"stepCount\", t.error_code AS \"errorCode\", t.created_at AS \"createdAt\"",
        from: "agent_tasks t WHERE t.owner_id = $1",
        order: "t.created_at DESC, t.id",
    },
    Section {
        key: "purchases",
        select: "p.id, 'X' || CASE p.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(p.record_number::text, 5, '0') AS \"recordNumber\", p.credits, p.status, p.currency, p.charged_amount AS \"chargedAmount\", p.provider, p.created_at AS \"createdAt\"",
        from: "agent_credit_purchases p WHERE p.owner_id = $1",
        order: "p.created_at DESC, p.id",
    },
    Section {
        key: "adjustments",
        select: "l.id, 'L' || CASE l.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(l.record_number::text, 5, '0') AS \"recordNumber\", l.credits, l.amount_cdf AS \"amountCdf\", l.note, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"byName\", l.created_by AS \"byId\", l.created_at AS \"createdAt\"",
        from: "agent_credit_ledger l LEFT JOIN identity_users u ON u.id = l.created_by WHERE l.owner_id = $1 AND l.reason = 'ADJUSTMENT'",
        order: "l.created_at DESC, l.id",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'agent_owner_terms' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
