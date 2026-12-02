SELECT ensure_engagement_partitions(3, 4);

WITH base AS (
    SELECT o.id AS listing_id, o.city_id, 6 + abs(hashtext(o.id)) % 22 AS volume
    FROM listings o
    WHERE o.id LIKE 'seed-offer-%' AND o.status = 'LIVE' AND o.id <> 'seed-offer-goma-guesthouse-mikeno'
),
sess AS (
    SELECT b.listing_id, b.city_id, g.ago, n.n, abs(hashtext(b.listing_id || ':' || g.ago || ':' || n.n)) AS h
    FROM base b
    CROSS JOIN generate_series(0, 89) AS g(ago)
    CROSS JOIN LATERAL generate_series(
        1,
        GREATEST(0, (b.volume * (100 - g.ago / 3) / 100) * (CASE WHEN EXTRACT(ISODOW FROM current_date - g.ago) >= 6 THEN 13 ELSE 10 END) / 10)
    ) AS n(n)
),
shaped AS (
    SELECT s.listing_id, s.city_id, s.h,
        s.listing_id || ':' || s.ago || ':' || s.n AS session_key,
        'seed-visitor-' || ((s.h / 37) % 6000) AS visitor_id,
        CASE WHEN (s.h / 5) % 100 < 35 THEN 'SEARCH' WHEN (s.h / 5) % 100 < 55 THEN 'DIRECT' WHEN (s.h / 5) % 100 < 70 THEN 'SHARE' WHEN (s.h / 5) % 100 < 88 THEN 'SOCIAL' ELSE 'EXTERNAL' END AS source,
        CASE WHEN (s.h / 7) % 100 < 62 THEN 'MOBILE' WHEN (s.h / 7) % 100 < 70 THEN 'TABLET' ELSE 'DESKTOP' END AS device,
        (s.h / 3) % 100 < 30 AS viewed,
        (s.h / 11) % 100 < 38 AS bounced,
        (current_date - s.ago)::timestamp + make_interval(hours => CASE WHEN (s.h / 23) % 100 < 45 THEN 18 + (s.h / 31) % 4 ELSE 7 + (s.h / 31) % 15 END, mins => (s.h / 29) % 60) AS at
    FROM sess s
),
final AS (
    SELECT f.*,
        (NOT f.viewed) OR f.source = 'SEARCH' AS impressed,
        CASE WHEN f.bounced THEN 1500 + (f.h / 13) % 7500 ELSE 12000 + (f.h / 13) % 110000 END AS dwell_ms,
        CASE WHEN f.bounced THEN 8 + (f.h / 17) % 35 ELSE 40 + (f.h / 17) % 61 END AS depth,
        CASE WHEN f.bounced THEN (f.h / 19) % 2 ELSE 1 + (f.h / 19) % 6 END AS photos
    FROM shaped f
    WHERE f.at <= now()
)
INSERT INTO listing_engagement_events (listing_id, session_id, event_type, day, city_id, visitor_id, value, source, device, created_at, updated_at)
SELECT f.listing_id, 'seed-session-' || md5(f.session_key), e.event_type,
    ((f.at::timestamptz) AT TIME ZONE COALESCE(c.timezone, 'UTC'))::date, f.city_id, f.visitor_id,
    e.value, f.source, f.device, f.at, f.at
FROM final f
LEFT JOIN cities c ON c.code = f.city_id
CROSS JOIN LATERAL (VALUES
    ('IMPRESSION', 0, f.impressed),
    ('VIEW', 0, f.viewed),
    ('DWELL', f.dwell_ms, f.viewed),
    ('SCROLL', f.depth, f.viewed),
    ('GALLERY', f.photos, f.viewed)
) AS e(event_type, value, keep)
WHERE e.keep
ON CONFLICT DO NOTHING;

SELECT rebuild_listing_engagement_daily(
    NULL, NULL,
    ARRAY(SELECT id FROM listings WHERE id LIKE 'seed-offer-%')
);
