CREATE TABLE activity_sessions (
    id text PRIMARY KEY,
    device_id text NOT NULL REFERENCES devices (id) ON DELETE CASCADE,
    platform text NOT NULL CHECK (platform IN ('web', 'android', 'ios')),
    city_id text CHECK (city_id IS NULL OR city_id IN ('GOMA', 'KIN')),
    started_at timestamptz NOT NULL DEFAULT now(),
    last_event_at timestamptz NOT NULL DEFAULT now(),
    event_count integer NOT NULL DEFAULT 0 CHECK (event_count >= 0),
    screen_count integer NOT NULL DEFAULT 0 CHECK (screen_count >= 0)
);

CREATE INDEX activity_sessions_device_idx ON activity_sessions (device_id, started_at DESC);
CREATE INDEX activity_sessions_recent_idx ON activity_sessions (last_event_at DESC);

CREATE TABLE activity_events (
    id bigserial PRIMARY KEY,
    device_id text NOT NULL REFERENCES devices (id) ON DELETE CASCADE,
    session_id text NOT NULL REFERENCES activity_sessions (id) ON DELETE CASCADE,
    kind text NOT NULL CHECK (kind IN (
        'app_open', 'screen_view', 'listing_view', 'search', 'filter',
        'favorite_add', 'favorite_remove', 'contact_reveal', 'share'
    )),
    screen text,
    target_type text CHECK (target_type IS NULL OR target_type IN ('listing', 'property', 'owner', 'category')),
    target_id text,
    query text,
    props jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(props) = 'object'),
    occurred_at timestamptz NOT NULL DEFAULT now(),
    received_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX activity_events_device_idx ON activity_events (device_id, occurred_at DESC);
CREATE INDEX activity_events_session_idx ON activity_events (session_id, occurred_at);
CREATE INDEX activity_events_kind_idx ON activity_events (kind, occurred_at DESC);
CREATE INDEX activity_events_target_idx ON activity_events (target_type, target_id, occurred_at DESC) WHERE target_id IS NOT NULL;
CREATE INDEX activity_events_screen_idx ON activity_events (screen, occurred_at DESC) WHERE screen IS NOT NULL;
CREATE INDEX activity_events_occurred_idx ON activity_events (occurred_at DESC);

CREATE TABLE activity_daily (
    day date NOT NULL,
    platform text NOT NULL CHECK (platform IN ('web', 'android', 'ios')),
    kind text NOT NULL,
    screen text NOT NULL DEFAULT '',
    event_count integer NOT NULL DEFAULT 0,
    device_count integer NOT NULL DEFAULT 0,
    session_count integer NOT NULL DEFAULT 0,
    PRIMARY KEY (day, platform, kind, screen)
);

CREATE TABLE activity_daily_search (
    day date NOT NULL,
    term text NOT NULL,
    search_count integer NOT NULL DEFAULT 0,
    device_count integer NOT NULL DEFAULT 0,
    PRIMARY KEY (day, term)
);

CREATE TABLE activity_settings (
    key text PRIMARY KEY CHECK (key IN ('RETENTION_DAYS', 'ROLLED_UP_THROUGH')),
    value_int integer NOT NULL,
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT activity_settings_retention_check CHECK (key <> 'RETENTION_DAYS' OR value_int BETWEEN 7 AND 730)
);

INSERT INTO activity_settings (key, value_int) VALUES ('RETENTION_DAYS', 90);

CREATE FUNCTION activity_rollup_day(target date) RETURNS void
LANGUAGE sql AS $$
    DELETE FROM activity_daily WHERE day = target;
    DELETE FROM activity_daily_search WHERE day = target;
    INSERT INTO activity_daily (day, platform, kind, screen, event_count, device_count, session_count)
    SELECT target, s.platform, e.kind, COALESCE(e.screen, ''), COUNT(*), COUNT(DISTINCT e.device_id), COUNT(DISTINCT e.session_id)
    FROM activity_events e JOIN activity_sessions s ON s.id = e.session_id
    WHERE e.occurred_at >= target AND e.occurred_at < target + 1
    GROUP BY s.platform, e.kind, COALESCE(e.screen, '');
    INSERT INTO activity_daily_search (day, term, search_count, device_count)
    SELECT target, lower(btrim(query)), COUNT(*), COUNT(DISTINCT device_id)
    FROM activity_events
    WHERE kind = 'search' AND query IS NOT NULL AND btrim(query) <> ''
      AND occurred_at >= target AND occurred_at < target + 1
    GROUP BY lower(btrim(query));
$$;
