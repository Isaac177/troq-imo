use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "subscriptions",
        select: "s.id, s.status, p.name_en AS plan, s.started_at AS \"startedAt\", s.ends_at AS \"endsAt\"",
        from: "owner_plan_subscriptions s JOIN plans p ON p.id = s.plan_id WHERE s.payment_id = $1",
        order: "s.started_at DESC",
    },
    Section {
        key: "ownerPayments",
        select: "x.id, 'T' || CASE x.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(x.record_number::text, 5, '0') AS \"recordNumber\", p.name_en AS plan, x.status, x.currency, x.charged_amount AS \"chargedAmount\", x.created_at AS \"createdAt\"",
        from: "plan_payments x JOIN plans p ON p.id = x.plan_id WHERE x.owner_id = (SELECT owner_id FROM plan_payments WHERE id = $1) AND x.id <> $1",
        order: "x.created_at DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'plan_payment' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
