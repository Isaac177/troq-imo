INSERT INTO devices (id, platform, user_id, city_id, locale, timezone, app_version, device_kind, first_seen_at, last_seen_at, linked_at)
SELECT 'dev-5eed' || lpad(n::text, 28, '0'),
       (ARRAY['web', 'android', 'ios'])[1 + n % 3],
       CASE WHEN n <= 6 THEN 'seed-user-goma-buyer' || CASE WHEN n = 1 THEN '' ELSE '-' || n END END,
       'GOMA',
       CASE WHEN n % 2 = 0 THEN 'fr' ELSE 'en' END,
       'Africa/Lubumbashi',
       CASE WHEN n % 3 = 0 THEN NULL WHEN n % 2 = 0 THEN '1.4.2' ELSE '1.5.0' END,
       (ARRAY['MOBILE', 'DESKTOP', 'MOBILE', 'TABLET'])[1 + n % 4],
       now() - interval '16 days',
       now() - make_interval(mins => n),
       CASE WHEN n <= 6 THEN now() - interval '12 days' END
FROM generate_series(1, 12) n
ON CONFLICT (id) DO NOTHING;

DELETE FROM activity_sessions WHERE device_id LIKE 'dev-5eed%';

INSERT INTO activity_sessions (id, device_id, platform, city_id, started_at, last_event_at, event_count, screen_count)
SELECT 'ses-' || md5(d.id || day::text), d.id, d.platform, d.city_id,
       day + make_interval(hours => 7 + (hashtext(d.id || day::text) & 15)), day + make_interval(hours => 7 + (hashtext(d.id || day::text) & 15)), 0, 0
FROM devices d
CROSS JOIN generate_series(current_date - 13, current_date, interval '1 day') day
WHERE d.id LIKE 'dev-5eed%' AND (hashtext(d.id || day::text || 'p') & 7) < 5;

WITH listings_pool AS (
    SELECT array_agg(id ORDER BY id) AS ids FROM listings WHERE id LIKE 'seed-lst-goma-%' AND status = 'LIVE' AND deleted_at IS NULL
),
terms AS (
    SELECT ARRAY['apartment goma', 'toyota', 'sofa', 'iphone 13', 'villa ngangi', 'wedding dress', 'generator', 'laptop', 'motorbike', 'studio kinshasa'] AS items
),
slots AS (
    SELECT s.id AS session_id, s.device_id, s.started_at, k, hashtext(s.id || k::text) AS h
    FROM activity_sessions s CROSS JOIN generate_series(1, 9) k
    WHERE s.device_id LIKE 'dev-5eed%'
)
INSERT INTO activity_events (device_id, session_id, kind, screen, target_type, target_id, query, props, occurred_at)
SELECT device_id, session_id,
       CASE k WHEN 1 THEN 'app_open' WHEN 2 THEN 'screen_view' WHEN 3 THEN 'search' WHEN 4 THEN 'screen_view'
              WHEN 5 THEN 'listing_view' WHEN 6 THEN 'listing_view' WHEN 7 THEN CASE WHEN h % 3 = 0 THEN 'favorite_add' ELSE 'listing_view' END
              WHEN 8 THEN CASE WHEN h % 5 = 0 THEN 'contact_reveal' WHEN h % 4 = 0 THEN 'share' ELSE 'screen_view' END
              ELSE CASE WHEN h % 6 = 0 THEN 'favorite_remove' ELSE 'filter' END END,
       CASE k WHEN 1 THEN 'home' WHEN 2 THEN 'home' WHEN 3 THEN 'search' WHEN 4 THEN 'search_results'
              WHEN 8 THEN CASE WHEN h % 5 = 0 OR h % 4 = 0 THEN 'listing' ELSE 'favourites' END
              WHEN 9 THEN 'search_results' ELSE 'listing' END,
       CASE WHEN k IN (5, 6, 7, 8) AND NOT (k = 8 AND h % 5 <> 0 AND h % 4 <> 0) THEN 'listing' END,
       CASE WHEN k IN (5, 6, 7, 8) AND NOT (k = 8 AND h % 5 <> 0 AND h % 4 <> 0)
            THEN (SELECT ids[1 + (abs(h) % array_length(ids, 1))] FROM listings_pool) END,
       CASE WHEN k = 3 THEN (SELECT items[1 + (abs(h) % array_length(items, 1))] FROM terms) END,
       CASE WHEN k = 3 THEN jsonb_build_object('results', CASE WHEN abs(h) % 7 = 0 THEN 0 ELSE abs(h) % 40 + 1 END)
            WHEN k = 9 THEN jsonb_build_object('filter', (ARRAY['price', 'city', 'category'])[1 + abs(h) % 3])
            ELSE '{}'::jsonb END,
       started_at + make_interval(secs => k * 45 + abs(h) % 30)
FROM slots
WHERE started_at + make_interval(secs => k * 45 + abs(h) % 30) <= now();

DELETE FROM activity_sessions s WHERE s.device_id LIKE 'dev-5eed%' AND NOT EXISTS (SELECT 1 FROM activity_events e WHERE e.session_id = s.id);

UPDATE activity_sessions s SET
    last_event_at = agg.last_at,
    event_count = agg.events,
    screen_count = agg.screens
FROM (
    SELECT session_id, MAX(occurred_at) AS last_at, COUNT(*)::int AS events,
           COUNT(*) FILTER (WHERE kind IN ('screen_view', 'listing_view'))::int AS screens
    FROM activity_events WHERE device_id LIKE 'dev-5eed%' GROUP BY session_id
) agg
WHERE agg.session_id = s.id;

INSERT INTO device_favorites (device_id, listing_id, created_at)
SELECT e.device_id, e.target_id, MIN(e.occurred_at)
FROM activity_events e JOIN listings l ON l.id = e.target_id
WHERE e.device_id LIKE 'dev-5eed%' AND e.kind = 'favorite_add'
GROUP BY e.device_id, e.target_id
ON CONFLICT DO NOTHING;

INSERT INTO device_views (device_id, listing_id, view_count, first_viewed_at, last_viewed_at)
SELECT e.device_id, e.target_id, COUNT(*)::int, MIN(e.occurred_at), MAX(e.occurred_at)
FROM activity_events e JOIN listings l ON l.id = e.target_id
WHERE e.device_id LIKE 'dev-5eed%' AND e.kind = 'listing_view'
GROUP BY e.device_id, e.target_id
ON CONFLICT DO NOTHING;
