use crate::detail::Section;

pub static SECTIONS: [Section; 5] = [
    Section {
        key: "conversation",
        select: "m.id, m.sender_user_id AS \"senderId\", COALESCE(NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), ''), u.email, u.phone) AS \"senderName\", m.sender_side AS \"senderSide\", m.body, m.image_key IS NOT NULL AS \"hasImage\", m.id = (SELECT message_id FROM chat_reports WHERE id = $1) AS reported, m.created_at AS \"createdAt\"",
        from: "chat_messages m LEFT JOIN identity_users u ON u.id = m.sender_user_id WHERE m.conversation_id = (SELECT conversation_id FROM chat_reports WHERE id = $1)",
        order: "m.created_at DESC, m.id DESC",
    },
    Section {
        key: "reporterHistory",
        select: "r.id, r.reason_code AS \"reasonCode\", r.status, COALESCE(NULLIF(trim(concat_ws(' ', rd.first_name, rd.last_name)), ''), rd.email) AS \"reportedName\", r.reported_user_id AS \"reportedId\", r.created_at AS \"createdAt\"",
        from: "chat_reports r LEFT JOIN identity_users rd ON rd.id = r.reported_user_id WHERE r.reporter_user_id = (SELECT reporter_user_id FROM chat_reports WHERE id = $1) AND r.id <> $1",
        order: "r.created_at DESC, r.id",
    },
    Section {
        key: "reportedHistory",
        select: "r.id, r.reason_code AS \"reasonCode\", r.status, COALESCE(NULLIF(trim(concat_ws(' ', rp.first_name, rp.last_name)), ''), rp.email) AS \"reporterName\", r.reporter_user_id AS \"reporterId\", r.created_at AS \"createdAt\"",
        from: "chat_reports r LEFT JOIN identity_users rp ON rp.id = r.reporter_user_id WHERE r.reported_user_id = (SELECT reported_user_id FROM chat_reports WHERE id = $1) AND r.id <> $1",
        order: "r.created_at DESC, r.id",
    },
    Section {
        key: "reportedMessages",
        select: "m.id, m.conversation_id AS \"conversationId\", 'H' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0') AS \"conversationNumber\", m.body, m.image_key IS NOT NULL AS \"hasImage\", m.created_at AS \"createdAt\"",
        from: "chat_messages m JOIN chat_conversations c ON c.id = m.conversation_id WHERE m.sender_user_id = (SELECT reported_user_id FROM chat_reports WHERE id = $1)",
        order: "m.created_at DESC, m.id DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'chat_report' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
