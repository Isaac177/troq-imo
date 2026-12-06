use crate::detail::Section;

pub static SECTIONS: [Section; 7] = [
    Section {
        key: "documents",
        select: "d.id, d.kind, d.file_name AS \"fileName\", d.mime_type AS \"mimeType\", d.size_bytes AS \"sizeBytes\", d.status, d.reason_code AS \"reasonCode\", d.reviewed_by AS \"reviewerId\", NULLIF(trim(concat_ws(' ', r.first_name, r.last_name)), '') AS \"reviewerName\", d.created_at AS \"createdAt\", d.reviewed_at AS \"reviewedAt\"",
        from: "owner_application_documents d LEFT JOIN identity_users r ON r.id = d.reviewed_by WHERE d.application_id = $1",
        order: "d.created_at",
    },
    Section {
        key: "applicantHistory",
        select: "o.id, 'J' || CASE o.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(o.record_number::text, 5, '0') AS \"recordNumber\", o.display_name AS \"displayName\", o.kind, o.status, o.reason_code AS \"reasonCode\", o.submitted_at AS \"submittedAt\", o.decided_at AS \"decidedAt\", o.created_at AS \"createdAt\"",
        from: "owner_applications o WHERE o.applicant_user_id = (SELECT applicant_user_id FROM owner_applications WHERE id = $1) AND o.id <> $1",
        order: "o.created_at DESC",
    },
    Section {
        key: "applicantOwners",
        select: "o.id, 'O' || CASE o.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(o.record_number::text, 5, '0') AS \"recordNumber\", o.display_name AS \"displayName\", o.kind, o.status, m.is_primary AS \"isPrimary\", m.status AS \"membership\", m.created_at AS \"createdAt\"",
        from: "owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = (SELECT applicant_user_id FROM owner_applications WHERE id = $1)",
        order: "m.created_at DESC",
    },
    Section {
        key: "createdOwner",
        select: "o.id, 'O' || CASE o.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(o.record_number::text, 5, '0') AS \"recordNumber\", o.display_name AS \"displayName\", o.kind, o.status, o.created_at AS \"createdAt\", o.deleted_at AS \"deletedAt\"",
        from: "owners o WHERE o.id = (SELECT owner_id FROM owner_applications WHERE id = $1)",
        order: "o.created_at DESC",
    },
    Section {
        key: "ownerMembers",
        select: "m.id, m.user_id AS \"userId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"userName\", m.is_primary AS \"isPrimary\", m.status, m.created_at AS \"createdAt\", m.removed_at AS \"removedAt\"",
        from: "owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = (SELECT owner_id FROM owner_applications WHERE id = $1)",
        order: "m.created_at",
    },
    Section {
        key: "statusHistory",
        select: "h.id, h.status, h.reason_code AS \"reasonCode\", h.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", h.created_at AS \"createdAt\"",
        from: "owner_status_history h LEFT JOIN identity_users u ON u.id = h.actor_user_id WHERE h.owner_id = (SELECT owner_id FROM owner_applications WHERE id = $1)",
        order: "h.created_at DESC",
    },
    Section {
        key: "audit",
        select: "a.id, a.action, a.actor_user_id AS \"actorId\", NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS \"actorName\", a.reason, a.change_record AS change, a.created_at AS \"createdAt\"",
        from: "kernel_audit_records a LEFT JOIN identity_users u ON u.id = a.actor_user_id WHERE (a.resource_type = 'owner_application' AND a.resource_id = $1) OR (a.resource_type = 'owner_application_document' AND a.resource_id IN (SELECT id FROM owner_application_documents WHERE application_id = $1))",
        order: "a.created_at DESC",
    },
];
