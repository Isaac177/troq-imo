CREATE TABLE moderation_settings (
    key text PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9_]{1,47}$'),
    value_int integer NOT NULL CHECK (value_int >= 0),
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO moderation_settings (key, value_int) VALUES
    ('duplicate_title_similarity_pct', 85),
    ('price_min_samples', 15),
    ('price_low_pct', 25),
    ('price_high_pct', 400),
    ('daily_post_limit', 30),
    ('new_account_days', 14),
    ('strike_flag_at', 2),
    ('strike_limit_at', 3),
    ('strike_limit_days', 7),
    ('strike_block_at', 5),
    ('strike_block_days', 30),
    ('strike_expiry_days', 180)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE listings ADD COLUMN moderation_flags jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX listings_moderation_flags_idx ON listings (city_id, status, updated_at DESC)
    WHERE moderation_flags <> '[]'::jsonb;

CREATE TABLE moderation_checks (
    id text PRIMARY KEY,
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    owner_id text NOT NULL REFERENCES owners (id),
    city_id text NOT NULL REFERENCES cities (code),
    run_at timestamptz NOT NULL DEFAULT now(),
    outcome text NOT NULL CHECK (outcome IN ('PASS', 'FLAG', 'REJECT')),
    flags jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(flags) = 'array')
);

CREATE INDEX moderation_checks_listing_idx ON moderation_checks (listing_id, run_at DESC);
CREATE INDEX moderation_checks_owner_idx ON moderation_checks (owner_id, run_at DESC);
CREATE INDEX moderation_checks_outcome_idx ON moderation_checks (city_id, outcome, run_at DESC) WHERE outcome <> 'PASS';

CREATE INDEX listing_translations_title_trgm_idx
    ON listing_translations USING gin (lower(immutable_unaccent(title)) gin_trgm_ops);

CREATE INDEX listings_price_median_idx ON listings (city_id, category_id, price_cdf)
    WHERE status = 'LIVE' AND price_cdf IS NOT NULL;

CREATE INDEX listings_vin_idx ON listings ((upper(btrim(attributes ->> 'vin'))))
    WHERE attributes ? 'vin' AND status IN ('PENDING', 'LIVE', 'PAUSED');

CREATE INDEX listings_imei_idx ON listings ((upper(btrim(attributes ->> 'imei'))))
    WHERE attributes ? 'imei' AND status IN ('PENDING', 'LIVE', 'PAUSED');
