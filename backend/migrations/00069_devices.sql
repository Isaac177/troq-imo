CREATE TABLE devices (
    id text PRIMARY KEY,
    platform text NOT NULL CHECK (platform IN ('web', 'android', 'ios')),
    user_id text REFERENCES identity_users (id) ON DELETE SET NULL,
    city_id text CHECK (city_id IS NULL OR city_id IN ('GOMA', 'KIN')),
    locale text,
    timezone text,
    app_version text,
    device_kind text CHECK (device_kind IS NULL OR device_kind IN ('MOBILE', 'TABLET', 'DESKTOP')),
    push_token text,
    push_token_updated_at timestamptz,
    preferences jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(preferences) = 'object'),
    first_seen_at timestamptz NOT NULL DEFAULT now(),
    last_seen_at timestamptz NOT NULL DEFAULT now(),
    linked_at timestamptz
);

CREATE UNIQUE INDEX devices_push_token_idx ON devices (push_token) WHERE push_token IS NOT NULL;
CREATE INDEX devices_user_idx ON devices (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX devices_last_seen_idx ON devices (last_seen_at);

CREATE TABLE device_favorites (
    device_id text NOT NULL REFERENCES devices (id) ON DELETE CASCADE,
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (device_id, offer_id)
);

CREATE INDEX device_favorites_recent_idx ON device_favorites (device_id, created_at DESC);
CREATE INDEX device_favorites_offer_idx ON device_favorites (offer_id);

CREATE TABLE device_views (
    device_id text NOT NULL REFERENCES devices (id) ON DELETE CASCADE,
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    view_count integer NOT NULL DEFAULT 1 CHECK (view_count >= 1),
    first_viewed_at timestamptz NOT NULL DEFAULT now(),
    last_viewed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (device_id, offer_id)
);

CREATE INDEX device_views_recent_idx ON device_views (device_id, last_viewed_at DESC);
CREATE INDEX device_views_offer_idx ON device_views (offer_id);
