const NUMBER: &str = "'H' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0')";
const RESERVATION_NUMBER: &str = "'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0')";

pub(super) fn inner(scope: &str) -> String {
    format!(
        r#"SELECT c.id, {NUMBER} AS record_number, c.kind, c.status, c.subject_type, c.subject_id,
            CASE c.subject_type
                WHEN 'OFFER' THEN (SELECT listing_title(o, 'en') FROM listings o WHERE o.id = c.subject_id)
                WHEN 'RESERVATION' THEN (SELECT {RESERVATION_NUMBER} FROM stay_reservations r WHERE r.id = c.subject_id)
            END AS subject_title_en,
            CASE c.subject_type
                WHEN 'OFFER' THEN (SELECT listing_title(o, 'fr') FROM listings o WHERE o.id = c.subject_id)
                WHEN 'RESERVATION' THEN (SELECT {RESERVATION_NUMBER} FROM stay_reservations r WHERE r.id = c.subject_id)
            END AS subject_title_fr,
            c.user_id, COALESCE(NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), ''), u.email, u.phone) AS user_name,
            c.owner_id, h.display_name AS owner_name, c.assigned_staff_id, c.blocked_side,
            COALESCE(NULLIF(lm.body, ''), 'Photo') AS last_body, c.last_message_at AS last_at, lm.sender_side AS last_side,
            (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.sender_side <> $2
                AND m.created_at > COALESCE((SELECT rd.last_read_at FROM chat_reads rd WHERE rd.conversation_id = c.id AND rd.user_id = $3), 'epoch'::timestamptz)) AS unread_count,
            (SELECT MAX(rd.last_read_at) FROM chat_reads rd WHERE rd.conversation_id = c.id AND CASE $2::text
                WHEN 'USER' THEN rd.user_id <> c.user_id
                WHEN 'OWNER' THEN rd.user_id NOT IN (SELECT om.user_id FROM owner_members om WHERE om.owner_id = c.owner_id)
                ELSE rd.user_id = c.user_id OR rd.user_id IN (SELECT om.user_id FROM owner_members om WHERE om.owner_id = c.owner_id)
            END) AS peer_read_at,
            c.created_at, u.avatar_key AS user_avatar_key, h.logo_key AS owner_logo_key
           FROM chat_conversations c
           LEFT JOIN identity_users u ON u.id = c.user_id
           LEFT JOIN owners h ON h.id = c.owner_id
           LEFT JOIN LATERAL (SELECT body, sender_side FROM chat_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1) lm ON TRUE
           WHERE c.city_id = $1 AND {scope}"#
    )
}

