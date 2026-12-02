CREATE TABLE listing_engagement_daily (
    day date NOT NULL,
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    event_type text NOT NULL CHECK (event_type IN ('IMPRESSION', 'VIEW', 'DWELL', 'GALLERY', 'SCROLL', 'SHARE')),
    city_id text NOT NULL,
    category_id text,
    event_count bigint NOT NULL DEFAULT 0,
    unique_visitors bigint NOT NULL DEFAULT 0,
    value_sum bigint NOT NULL DEFAULT 0,
    qualified_count bigint NOT NULL DEFAULT 0,
    qualified_value_sum bigint NOT NULL DEFAULT 0,
    source_search bigint NOT NULL DEFAULT 0,
    source_direct bigint NOT NULL DEFAULT 0,
    source_share bigint NOT NULL DEFAULT 0,
    source_social bigint NOT NULL DEFAULT 0,
    source_external bigint NOT NULL DEFAULT 0,
    device_mobile bigint NOT NULL DEFAULT 0,
    device_tablet bigint NOT NULL DEFAULT 0,
    device_desktop bigint NOT NULL DEFAULT 0,
    clicked_count bigint NOT NULL DEFAULT 0,
    engaged_count bigint NOT NULL DEFAULT 0,
    bounced_count bigint NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (day, listing_id, event_type)
);

CREATE INDEX listing_engagement_daily_listing_idx ON listing_engagement_daily (listing_id, day);
CREATE INDEX listing_engagement_daily_city_idx ON listing_engagement_daily (city_id, day);
CREATE INDEX listing_engagement_daily_category_idx ON listing_engagement_daily (category_id, day) WHERE category_id IS NOT NULL;

CREATE TABLE listing_engagement_hourly (
    day date NOT NULL,
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    hour smallint NOT NULL CHECK (hour BETWEEN 0 AND 23),
    city_id text NOT NULL,
    views bigint NOT NULL DEFAULT 0,
    PRIMARY KEY (day, listing_id, hour)
);

CREATE INDEX listing_engagement_hourly_listing_idx ON listing_engagement_hourly (listing_id, day);
