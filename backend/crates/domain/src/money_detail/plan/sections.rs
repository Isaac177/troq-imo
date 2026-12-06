use crate::detail::Section;

pub static SECTIONS: [Section; 5] = [
    Section {
        key: "subscribers",
        select: "s.id, s.owner_id AS \"ownerId\", o.display_name AS \"ownerName\", s.status, s.started_at AS \"startedAt\", s.ends_at AS \"endsAt\"",
        from: "owner_plan_subscriptions s JOIN owners o ON o.id = s.owner_id WHERE s.plan_id = $1 AND s.city_id = $2",
        order: "s.started_at DESC, s.id",
    },
    Section {
        key: "payments",
        select: "x.id, 'T' || CASE x.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(x.record_number::text, 5, '0') AS \"recordNumber\", x.owner_id AS \"ownerId\", o.display_name AS \"ownerName\", x.status, x.currency, x.charged_amount AS \"chargedAmount\", x.created_at AS \"createdAt\"",
        from: "plan_payments x JOIN owners o ON o.id = x.owner_id WHERE x.plan_id = $1 AND x.city_id = $2",
        order: "x.created_at DESC, x.id",
    },
    Section {
        key: "revenue",
        select: "m.month, m.payments, m.\"amountCdf\"",
        from: "(SELECT date_trunc('month', x.decided_at)::date AS month, COUNT(*) AS payments, SUM(x.amount_cdf)::bigint AS \"amountCdf\" FROM plan_payments x WHERE x.plan_id = $1 AND x.city_id = $2 AND x.status = 'APPROVED' AND x.decided_at IS NOT NULL GROUP BY 1) m",
        order: "m.month DESC",
    },
    Section {
        key: "categoryLimits",
        select: "l.id, c.path, (SELECT t.name FROM category_translations t WHERE t.category_id = c.id AND t.locale = 'en') AS \"nameEn\", (SELECT t.name FROM category_translations t WHERE t.category_id = c.id AND t.locale = 'fr') AS \"nameFr\", l.active_limit AS \"activeLimit\", l.weight",
        from: "plan_category_limits l LEFT JOIN categories c ON c.id = l.category_id WHERE l.plan_id = $1 AND $2::text IS NOT NULL",
        order: "c.path, l.id",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'plan' AND a.resource_id = $1 AND $2::text IS NOT NULL",
        order: "a.created_at DESC",
    },
];
