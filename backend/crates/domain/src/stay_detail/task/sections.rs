use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "propertyTasks",
        select: "t.id, 'Q' || CASE t.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(t.record_number::text, 5, '0') AS \"recordNumber\", t.\"taskType\" AS \"taskType\", t.state, t.priority, NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"assigneeName\", t.\"assigneeUserId\" AS \"assigneeId\", t.\"createdAt\" AS \"createdAt\", t.\"completedAt\" AS \"completedAt\"",
        from: "stay_operations_tasks t LEFT JOIN identity_users u ON u.id = t.\"assigneeUserId\" WHERE t.\"propertyId\" = (SELECT \"propertyId\" FROM stay_operations_tasks WHERE id = $1) AND t.id <> $1",
        order: "t.\"createdAt\" DESC",
    },
    Section {
        key: "unitTasks",
        select: "t.id, 'Q' || CASE t.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(t.record_number::text, 5, '0') AS \"recordNumber\", t.\"taskType\" AS \"taskType\", t.state, t.priority, t.\"createdAt\" AS \"createdAt\", t.\"completedAt\" AS \"completedAt\"",
        from: "stay_operations_tasks t WHERE t.\"physicalUnitId\" IS NOT NULL AND t.\"physicalUnitId\" = (SELECT \"physicalUnitId\" FROM stay_operations_tasks WHERE id = $1) AND t.id <> $1",
        order: "t.\"createdAt\" DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type IN ('operations_task') AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
