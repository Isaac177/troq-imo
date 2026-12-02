CREATE FUNCTION purge_engagement_events(p_retain_months integer DEFAULT 13)
RETURNS SETOF text
LANGUAGE plpgsql AS $$
DECLARE
    cutoff date;
    part record;
    part_month date;
BEGIN
    IF p_retain_months < 1 THEN
        RAISE EXCEPTION 'retain months must be at least 1';
    END IF;
    cutoff := (date_trunc('month', current_date) - make_interval(months => p_retain_months))::date;
    FOR part IN
        SELECT c.relname
        FROM pg_inherits i
        JOIN pg_class c ON c.oid = i.inhrelid
        WHERE i.inhparent = 'listing_engagement_events'::regclass AND c.relname ~ '_p[0-9]{6}$'
        ORDER BY c.relname
    LOOP
        part_month := to_date(right(part.relname, 6), 'YYYYMM');
        IF part_month < cutoff THEN
            EXECUTE format('DROP TABLE %I', part.relname);
            RETURN NEXT part.relname::text;
        END IF;
    END LOOP;
    DELETE FROM listing_engagement_events_default WHERE day < cutoff;
    RETURN;
END
$$;

CREATE FUNCTION rebuild_listing_engagement_daily(p_from date DEFAULT NULL, p_to date DEFAULT NULL, p_listing_ids text[] DEFAULT NULL)
RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE
    written bigint;
BEGIN
    DELETE FROM listing_engagement_hourly h
    WHERE (p_from IS NULL OR h.day >= p_from) AND (p_to IS NULL OR h.day <= p_to)
        AND (p_listing_ids IS NULL OR h.listing_id = ANY (p_listing_ids));
    DELETE FROM listing_engagement_daily d
    WHERE (p_from IS NULL OR d.day >= p_from) AND (p_to IS NULL OR d.day <= p_to)
        AND (p_listing_ids IS NULL OR d.listing_id = ANY (p_listing_ids));

    INSERT INTO listing_engagement_hourly (day, listing_id, hour, city_id, views)
    SELECT e.day, e.listing_id, EXTRACT(HOUR FROM e.created_at AT TIME ZONE COALESCE(c.timezone, 'UTC'))::int, MAX(e.city_id), COUNT(*)
    FROM listing_engagement_events e
    LEFT JOIN cities c ON c.code = e.city_id
    WHERE e.event_type = 'VIEW'
        AND (p_from IS NULL OR e.day >= p_from) AND (p_to IS NULL OR e.day <= p_to)
        AND (p_listing_ids IS NULL OR e.listing_id = ANY (p_listing_ids))
    GROUP BY 1, 2, 3;

    WITH ev AS (
        SELECT e.* FROM listing_engagement_events e
        WHERE (p_from IS NULL OR e.day >= p_from) AND (p_to IS NULL OR e.day <= p_to)
            AND (p_listing_ids IS NULL OR e.listing_id = ANY (p_listing_ids))
    ),
    sess AS (
        SELECT day, listing_id, session_id,
            BOOL_OR(event_type = 'IMPRESSION') AS impressed,
            BOOL_OR(event_type = 'VIEW') AS viewed,
            COALESCE(MAX(value) FILTER (WHERE event_type = 'DWELL'), 0) AS dwell,
            COALESCE(MAX(value) FILTER (WHERE event_type = 'GALLERY'), 0) AS photos,
            COALESCE(MAX(value) FILTER (WHERE event_type = 'SCROLL'), 0) AS depth
        FROM ev GROUP BY day, listing_id, session_id
    ),
    flags AS (
        SELECT day, listing_id,
            COUNT(*) FILTER (WHERE impressed AND viewed) AS clicked,
            COUNT(*) FILTER (WHERE viewed AND (dwell >= 15000 OR photos >= 3 OR depth >= 75)) AS engaged,
            COUNT(*) FILTER (WHERE viewed AND dwell < 10000 AND depth < 50 AND photos < 2) AS bounced
        FROM sess GROUP BY day, listing_id
    ),
    grouped AS (
        SELECT e.day, e.listing_id, e.event_type,
            COUNT(*) AS event_count,
            COUNT(DISTINCT e.visitor_id) AS unique_visitors,
            COALESCE(SUM(e.value), 0) AS value_sum,
            COUNT(*) FILTER (WHERE e.event_type = 'DWELL' AND e.value >= 1000) AS qualified_count,
            COALESCE(SUM(e.value) FILTER (WHERE e.event_type = 'DWELL' AND e.value >= 1000), 0) AS qualified_value_sum,
            COUNT(*) FILTER (WHERE e.source = 'SEARCH') AS source_search,
            COUNT(*) FILTER (WHERE e.source = 'DIRECT' OR e.source IS NULL) AS source_direct,
            COUNT(*) FILTER (WHERE e.source = 'SHARE') AS source_share,
            COUNT(*) FILTER (WHERE e.source = 'SOCIAL') AS source_social,
            COUNT(*) FILTER (WHERE e.source = 'EXTERNAL') AS source_external,
            COUNT(*) FILTER (WHERE e.device = 'MOBILE') AS device_mobile,
            COUNT(*) FILTER (WHERE e.device = 'TABLET') AS device_tablet,
            COUNT(*) FILTER (WHERE e.device = 'DESKTOP' OR e.device IS NULL) AS device_desktop
        FROM ev e GROUP BY e.day, e.listing_id, e.event_type
    )
    INSERT INTO listing_engagement_daily (
        day, listing_id, event_type, city_id, category_id, event_count, unique_visitors, value_sum,
        qualified_count, qualified_value_sum,
        source_search, source_direct, source_share, source_social, source_external,
        device_mobile, device_tablet, device_desktop, clicked_count, engaged_count, bounced_count
    )
    SELECT g.day, g.listing_id, g.event_type, l.city_id, l.category_id, g.event_count, g.unique_visitors, g.value_sum,
        g.qualified_count, g.qualified_value_sum,
        g.source_search, g.source_direct, g.source_share, g.source_social, g.source_external,
        g.device_mobile, g.device_tablet, g.device_desktop,
        CASE WHEN g.event_type = 'VIEW' THEN COALESCE(f.clicked, 0) ELSE 0 END,
        CASE WHEN g.event_type = 'VIEW' THEN COALESCE(f.engaged, 0) ELSE 0 END,
        CASE WHEN g.event_type = 'VIEW' THEN COALESCE(f.bounced, 0) ELSE 0 END
    FROM grouped g
    JOIN listings l ON l.id = g.listing_id
    LEFT JOIN flags f ON f.day = g.day AND f.listing_id = g.listing_id;

    GET DIAGNOSTICS written = ROW_COUNT;
    RETURN written;
END
$$;

SELECT rebuild_listing_engagement_daily();
