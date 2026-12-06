use crate::detail::Section;

pub static SECTIONS: [Section; 3] = [
    Section {
        key: "messages",
        select: "m.id, m.sender_user_id AS \"senderId\", COALESCE(NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), ''), u.email, u.phone) AS \"senderName\", m.sender_side AS \"senderSide\", m.kind, m.body, m.image_key IS NOT NULL AS \"hasImage\", m.created_at AS \"createdAt\"",
        from: "chat_messages m LEFT JOIN identity_users u ON u.id = m.sender_user_id WHERE m.conversation_id = $1",
        order: "m.created_at DESC, m.id DESC",
    },
    Section {
        key: "reports",
        select: "r.id, r.reason_code AS \"reasonCode\", r.status, COALESCE(NULLIF(trim(concat_ws(' ', rp.first_name, rp.last_name)), ''), rp.email) AS \"reporterName\", r.reporter_user_id AS \"reporterId\", COALESCE(NULLIF(trim(concat_ws(' ', rd.first_name, rd.last_name)), ''), rd.email) AS \"reportedName\", r.reported_user_id AS \"reportedId\", r.note, r.created_at AS \"createdAt\"",
        from: "chat_reports r LEFT JOIN identity_users rp ON rp.id = r.reporter_user_id LEFT JOIN identity_users rd ON rd.id = r.reported_user_id WHERE r.conversation_id = $1",
        order: "r.created_at DESC, r.id",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE a.resource_type = 'chat_conversation' AND a.resource_id = $1",
        order: "a.created_at DESC",
    },
];
