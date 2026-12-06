pub fn search_sql() -> &'static str {
    r#"
WITH s AS (
    SELECT device_id, lower(btrim(query)) AS term, occurred_at,
           CASE WHEN jsonb_typeof(props -> 'results') = 'number' THEN (props ->> 'results')::int END AS results
    FROM activity_events
    WHERE kind = 'search' AND query IS NOT NULL AND btrim(query) <> '' AND occurred_at >= (current_date - ($1::int - 1))::timestamptz
)
SELECT jsonb_build_object(
    'totals', jsonb_build_object(
        'searches', (SELECT COUNT(*) FROM s),
        'devices', (SELECT COUNT(DISTINCT device_id) FROM s),
        'distinctTerms', (SELECT COUNT(DISTINCT term) FROM s),
        'zeroResults', (SELECT COUNT(*) FROM s WHERE results = 0)
    ),
    'terms', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', term, 'searches', n, 'devices', d, 'zeroResults', z) ORDER BY n DESC), '[]'::jsonb)
        FROM (SELECT term, COUNT(*) AS n, COUNT(DISTINCT device_id) AS d, COUNT(*) FILTER (WHERE results = 0) AS z FROM s GROUP BY term ORDER BY 2 DESC LIMIT 30) t),
    'zeroResultTerms', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', term, 'searches', n) ORDER BY n DESC), '[]'::jsonb)
        FROM (SELECT term, COUNT(*) AS n FROM s WHERE results = 0 GROUP BY term ORDER BY 2 DESC LIMIT 20) t),
    'daily', (SELECT COALESCE(jsonb_agg(jsonb_build_object('day', to_char(g::date, 'YYYY-MM-DD'), 'searches', COALESCE(c.n, 0)) ORDER BY g), '[]'::jsonb)
        FROM generate_series(current_date - ($1::int - 1), current_date, interval '1 day') g
        LEFT JOIN (SELECT occurred_at::date AS day, COUNT(*) AS n FROM s GROUP BY 1) c ON c.day = g::date),
    'archivedTerms', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', term, 'searches', n) ORDER BY n DESC), '[]'::jsonb)
        FROM (SELECT term, SUM(search_count)::bigint AS n FROM activity_daily_search
              WHERE day >= current_date - ($1::int - 1) AND day < COALESCE((SELECT MIN(occurred_at)::date FROM activity_events), current_date)
              GROUP BY term ORDER BY 2 DESC LIMIT 20) t)
)
"#
}

pub fn favourites_sql() -> String {
    format!(
        r#"
SELECT jsonb_build_object(
    'totals', jsonb_build_object(
        'favourites', (SELECT COUNT(*) FROM device_favorites),
        'devices', (SELECT COUNT(DISTINCT device_id) FROM device_favorites),
        'listings', (SELECT COUNT(DISTINCT listing_id) FROM device_favorites),
        'addedInWindow', (SELECT COUNT(*) FROM device_favorites WHERE created_at >= (current_date - ($1::int - 1))::timestamptz),
        'views', (SELECT COALESCE(SUM(view_count), 0) FROM device_views),
        'removedInWindow', (SELECT COUNT(*) FROM activity_events WHERE kind = 'favorite_remove' AND occurred_at >= (current_date - ($1::int - 1))::timestamptz)
    ),
    'topListings', (SELECT COALESCE(jsonb_agg(to_jsonb(t) ORDER BY t.favourites DESC), '[]'::jsonb) FROM (
        SELECT l.id, {title} AS title, {number} AS "recordNumber", COUNT(*) AS favourites,
               COALESCE((SELECT SUM(v.view_count) FROM device_views v WHERE v.listing_id = l.id), 0) AS views
        FROM device_favorites f JOIN listings l ON l.id = f.listing_id
        GROUP BY l.id ORDER BY 4 DESC, 2 LIMIT 20) t),
    'topViewed', (SELECT COALESCE(jsonb_agg(to_jsonb(t) ORDER BY t.views DESC), '[]'::jsonb) FROM (
        SELECT l.id, {title} AS title, {number} AS "recordNumber", SUM(v.view_count) AS views, COUNT(DISTINCT v.device_id) AS devices
        FROM device_views v JOIN listings l ON l.id = v.listing_id
        GROUP BY l.id ORDER BY 4 DESC, 2 LIMIT 20) t),
    'topUsers', (SELECT COALESCE(jsonb_agg(to_jsonb(t) ORDER BY t.favourites DESC), '[]'::jsonb) FROM (
        SELECT d.user_id AS "userId", {person} AS name, COUNT(*) AS favourites
        FROM device_favorites f JOIN devices d ON d.id = f.device_id JOIN identity_users u ON u.id = d.user_id
        GROUP BY d.user_id, u.first_name, u.last_name ORDER BY 3 DESC LIMIT 20) t),
    'daily', (SELECT COALESCE(jsonb_agg(jsonb_build_object('day', to_char(g::date, 'YYYY-MM-DD'), 'added', COALESCE(c.n, 0)) ORDER BY g), '[]'::jsonb)
        FROM generate_series(current_date - ($1::int - 1), current_date, interval '1 day') g
        LEFT JOIN (SELECT created_at::date AS day, COUNT(*) AS n FROM device_favorites GROUP BY 1) c ON c.day = g::date)
)
"#,
        title = crate::title_sql!("l"),
        number = crate::record_number_sql!("A", "l"),
        person = crate::person_sql!("u"),
    )
}
