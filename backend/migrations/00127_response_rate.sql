INSERT INTO moderation_settings (key, value_int) VALUES
    ('response_window_hours', 24),
    ('response_window_days', 90),
    ('response_min_sample', 5)
ON CONFLICT (key) DO NOTHING;

CREATE FUNCTION seller_trust_recalculate_response() RETURNS bigint
LANGUAGE plpgsql
AS $$
DECLARE
    window_hours integer := COALESCE((SELECT value_int FROM moderation_settings WHERE key = 'response_window_hours'), 24);
    window_days integer := COALESCE((SELECT value_int FROM moderation_settings WHERE key = 'response_window_days'), 90);
    min_sample integer := COALESCE((SELECT value_int FROM moderation_settings WHERE key = 'response_min_sample'), 5);
    touched bigint;
BEGIN
    WITH inbound AS (
        SELECT c.owner_id, c.id AS conversation_id, MIN(m.created_at) AS asked_at
        FROM chat_conversations c
        JOIN chat_messages m ON m.conversation_id = c.id AND m.sender_side = 'USER' AND m.kind = 'TEXT'
        WHERE c.kind = 'POST' AND c.owner_id IS NOT NULL
        GROUP BY c.owner_id, c.id
        HAVING MIN(m.created_at) >= now() - make_interval(days => window_days)
           AND MIN(m.created_at) <= now() - make_interval(hours => window_hours)
    ),
    answered AS (
        SELECT i.owner_id, i.conversation_id,
               EXISTS (
                   SELECT 1 FROM chat_messages r
                   WHERE r.conversation_id = i.conversation_id AND r.sender_side = 'OWNER' AND r.kind = 'TEXT'
                     AND r.created_at > i.asked_at AND r.created_at <= i.asked_at + make_interval(hours => window_hours)
               ) AS replied
        FROM inbound i
    ),
    totals AS (
        SELECT owner_id, count(*)::integer AS sample, count(*) FILTER (WHERE replied)::integer AS replied
        FROM answered GROUP BY owner_id
    ),
    updated AS (
        UPDATE seller_trust t
        SET response_rate = CASE WHEN COALESCE(x.sample, 0) >= min_sample THEN round(x.replied * 100.0 / x.sample, 2) END,
            response_sample = COALESCE(x.sample, 0),
            recalculated_at = now()
        FROM seller_trust s
        LEFT JOIN totals x ON x.owner_id = s.owner_id
        WHERE t.owner_id = s.owner_id
          AND (t.response_rate IS DISTINCT FROM CASE WHEN COALESCE(x.sample, 0) >= min_sample THEN round(x.replied * 100.0 / x.sample, 2) END
               OR t.response_sample IS DISTINCT FROM COALESCE(x.sample, 0))
        RETURNING t.owner_id
    )
    SELECT count(*) INTO touched FROM updated;
    RETURN touched;
END;
$$;
