pub const VISITORS_SQL: &str = r#"
WITH since AS (SELECT (current_date - ($1::int - 1))::timestamptz AS at),
ev AS (
    SELECT e.device_id, e.session_id, e.kind, e.screen, e.occurred_at, d.device_kind, d.locale, d.app_version, s.platform
    FROM activity_events e
    JOIN activity_sessions s ON s.id = e.session_id
    JOIN devices d ON d.id = e.device_id
    WHERE e.occurred_at >= (SELECT at FROM since)
),
days AS (
    SELECT g::date AS day FROM generate_series(current_date - ($1::int - 1), current_date, interval '1 day') g
),
raw AS (
    SELECT occurred_at::date AS day, COUNT(*) AS events, COUNT(DISTINCT device_id) AS devices, COUNT(DISTINCT session_id) AS sessions
    FROM ev GROUP BY 1
),
archived AS (
    SELECT day, SUM(event_count)::bigint AS events FROM activity_daily GROUP BY day
)
SELECT jsonb_build_object(
    'totals', jsonb_build_object(
        'events', (SELECT COUNT(*) FROM ev),
        'activeDevices', (SELECT COUNT(DISTINCT device_id) FROM ev),
        'sessions', (SELECT COUNT(DISTINCT session_id) FROM ev),
        'screenViews', (SELECT COUNT(*) FROM ev WHERE kind IN ('screen_view', 'listing_view')),
        'newDevices', (SELECT COUNT(*) FROM devices WHERE first_seen_at >= (SELECT at FROM since)),
        'totalDevices', (SELECT COUNT(*) FROM devices),
        'linkedDevices', (SELECT COUNT(*) FROM devices WHERE user_id IS NOT NULL),
        'avgSessionSeconds', COALESCE((SELECT ROUND(AVG(EXTRACT(EPOCH FROM (last_event_at - started_at))))::bigint FROM activity_sessions WHERE started_at >= (SELECT at FROM since)), 0)
    ),
    'daily', (SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'day', to_char(days.day, 'YYYY-MM-DD'),
        'events', COALESCE(raw.events, archived.events, 0),
        'devices', COALESCE(raw.devices, 0),
        'sessions', COALESCE(raw.sessions, 0)) ORDER BY days.day), '[]'::jsonb)
        FROM days LEFT JOIN raw ON raw.day = days.day LEFT JOIN archived ON archived.day = days.day),
    'platforms', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', platform, 'devices', devices, 'events', events) ORDER BY devices DESC), '[]'::jsonb)
        FROM (SELECT platform, COUNT(DISTINCT device_id) AS devices, COUNT(*) AS events FROM ev GROUP BY platform) t),
    'deviceKinds', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', COALESCE(device_kind, 'UNKNOWN'), 'devices', devices) ORDER BY devices DESC), '[]'::jsonb)
        FROM (SELECT device_kind, COUNT(DISTINCT device_id) AS devices FROM ev GROUP BY device_kind) t),
    'locales', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', COALESCE(locale, 'unknown'), 'devices', devices) ORDER BY devices DESC), '[]'::jsonb)
        FROM (SELECT locale, COUNT(DISTINCT device_id) AS devices FROM ev GROUP BY locale ORDER BY 2 DESC LIMIT 10) t),
    'versions', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', COALESCE(app_version, 'unknown'), 'devices', devices) ORDER BY devices DESC), '[]'::jsonb)
        FROM (SELECT app_version, COUNT(DISTINCT device_id) AS devices FROM ev GROUP BY app_version ORDER BY 2 DESC LIMIT 10) t),
    'topScreens', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', screen, 'views', views, 'devices', devices) ORDER BY views DESC), '[]'::jsonb)
        FROM (SELECT screen, COUNT(*) AS views, COUNT(DISTINCT device_id) AS devices FROM ev WHERE screen IS NOT NULL GROUP BY screen ORDER BY 2 DESC LIMIT 15) t)
)
"#;

pub const LIVE_SQL: &str = r#"
SELECT jsonb_build_object(
    'activeSessions', (SELECT COUNT(*) FROM activity_sessions WHERE last_event_at > now() - interval '5 minutes'),
    'activeDevices', (SELECT COUNT(DISTINCT device_id) FROM activity_sessions WHERE last_event_at > now() - interval '5 minutes'),
    'eventsLastHour', (SELECT COUNT(*) FROM activity_events WHERE occurred_at > now() - interval '1 hour'),
    'minutes', (SELECT COALESCE(jsonb_agg(jsonb_build_object('minute', to_char(m, 'HH24:MI'), 'events', COALESCE(c.events, 0)) ORDER BY m), '[]'::jsonb)
        FROM generate_series(date_trunc('minute', now()) - interval '29 minutes', date_trunc('minute', now()), interval '1 minute') m
        LEFT JOIN (SELECT date_trunc('minute', occurred_at) AS minute, COUNT(*) AS events FROM activity_events WHERE occurred_at > now() - interval '30 minutes' GROUP BY 1) c ON c.minute = m),
    'activeScreens', (SELECT COALESCE(jsonb_agg(jsonb_build_object('key', screen, 'devices', devices) ORDER BY devices DESC), '[]'::jsonb)
        FROM (SELECT screen, COUNT(DISTINCT device_id) AS devices FROM activity_events WHERE occurred_at > now() - interval '5 minutes' AND screen IS NOT NULL GROUP BY screen ORDER BY 2 DESC LIMIT 10) t),
    'recent', (SELECT COALESCE(jsonb_agg(to_jsonb(r) ORDER BY r."occurredAt" DESC), '[]'::jsonb) FROM (
        SELECT e.id, e.kind, e.screen, e.target_type AS "targetType", e.target_id AS "targetId", e.query, e.occurred_at AS "occurredAt",
               e.device_id AS "deviceId", d.platform, d.user_id AS "userId",
               NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS "userName"
        FROM activity_events e JOIN devices d ON d.id = e.device_id LEFT JOIN identity_users u ON u.id = d.user_id
        ORDER BY e.occurred_at DESC LIMIT 25) r)
)
"#;

pub const SESSIONS_FROM: &str = r#"
FROM activity_sessions s
JOIN devices d ON d.id = s.device_id
LEFT JOIN identity_users u ON u.id = d.user_id
WHERE ($1::boolean IS NOT TRUE OR s.last_event_at > now() - interval '5 minutes')
  AND ($2::text IS NULL OR s.device_id = $2)
"#;

pub const SESSIONS_SELECT: &str = r#"
s.id, s.device_id AS "deviceId", s.platform, s.started_at AS "startedAt", s.last_event_at AS "lastEventAt",
s.event_count AS "eventCount", s.screen_count AS "screenCount",
EXTRACT(EPOCH FROM (s.last_event_at - s.started_at))::bigint AS "durationSeconds",
(s.last_event_at > now() - interval '5 minutes') AS "active",
d.device_kind AS "deviceKind", d.locale, d.app_version AS "appVersion", d.user_id AS "userId",
NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS "userName",
(SELECT e.screen FROM activity_events e WHERE e.session_id = s.id AND e.screen IS NOT NULL ORDER BY e.occurred_at DESC LIMIT 1) AS "lastScreen"
"#;
