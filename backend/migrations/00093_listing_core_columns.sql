CREATE EXTENSION IF NOT EXISTS postgis;

ALTER TABLE listings ALTER COLUMN offer_kind DROP NOT NULL;
ALTER TABLE listing_revisions ALTER COLUMN offer_kind DROP NOT NULL;

ALTER TABLE listings
    ADD COLUMN category_id text REFERENCES categories (id),
    ADD COLUMN listing_type text,
    ADD COLUMN price_model text,
    ADD COLUMN price_max_cdf bigint,
    ADD COLUMN price_unit text,
    ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN source_locale text,
    ADD COLUMN region_id text,
    ADD COLUMN location geography(Point, 4326),
    ADD COLUMN location_precision text,
    ADD COLUMN contact_mode text;

ALTER TABLE listings
    ADD CONSTRAINT listings_listing_type_check CHECK (
        listing_type IS NULL OR listing_type IN (
            'SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME'
        )
    ),
    ADD CONSTRAINT listings_price_model_check CHECK (
        price_model IS NULL OR price_model IN ('FIXED', 'NEGOTIABLE', 'FROM', 'RANGE', 'ON_REQUEST', 'FREE', 'EXCHANGE')
    ),
    ADD CONSTRAINT listings_price_max_check CHECK (price_max_cdf IS NULL OR price_max_cdf >= 0),
    ADD CONSTRAINT listings_price_unit_check CHECK (
        price_unit IS NULL OR (price_period = 'PER_UNIT' AND price_unit ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,31}$')
    ),
    ADD CONSTRAINT listings_attributes_object_check CHECK (jsonb_typeof(attributes) = 'object'),
    ADD CONSTRAINT listings_source_locale_check CHECK (source_locale IS NULL OR source_locale ~ '^[a-z]{2}$'),
    ADD CONSTRAINT listings_location_precision_check CHECK (
        location_precision IS NULL OR location_precision IN ('EXACT', 'APPROXIMATE', 'HIDDEN')
    ),
    ADD CONSTRAINT listings_contact_mode_check CHECK (
        contact_mode IS NULL OR contact_mode IN ('REVEAL', 'REVEAL_SIGNED_IN', 'IN_APP', 'APPLY')
    ),
    ADD CONSTRAINT listings_price_shape_check CHECK (
        price_model IS NULL
        OR (price_model IN ('FIXED', 'NEGOTIABLE', 'FROM') AND price_cdf IS NOT NULL AND price_max_cdf IS NULL)
        OR (price_model = 'RANGE' AND price_cdf IS NOT NULL AND price_max_cdf IS NOT NULL AND price_max_cdf >= price_cdf)
        OR (price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE') AND price_cdf IS NULL AND price_max_cdf IS NULL)
    ),
    ADD CONSTRAINT listings_region_fkey FOREIGN KEY (region_id, city_id) REFERENCES regions (id, city_code);

ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_price_period_check;
ALTER TABLE listings ADD CONSTRAINT listings_price_period_check CHECK (
    price_period IN ('ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT')
    AND (
        price_model IS NOT NULL
        OR (offer_kind = 'sale' AND price_period = 'ONE_TIME')
        OR (offer_kind = 'rent_long' AND price_period = 'MONTH')
        OR (offer_kind = 'rent_nightly' AND price_period = 'NIGHT')
    )
);

ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_price_on_request_check;
ALTER TABLE listings ADD CONSTRAINT listings_price_on_request_check CHECK (
    price_model IS NOT NULL
    OR (price_on_request AND price_cdf IS NULL)
    OR (NOT price_on_request AND price_cdf IS NOT NULL)
);

CREATE INDEX listings_category_public_idx ON listings (city_id, status, category_id, published_at DESC);
CREATE INDEX listings_category_idx ON listings (category_id) WHERE category_id IS NOT NULL;
CREATE INDEX listings_attributes_gin_idx ON listings USING gin (attributes jsonb_path_ops);
CREATE INDEX listings_region_idx ON listings (city_id, status, region_id) WHERE region_id IS NOT NULL;
CREATE INDEX listings_location_gist_idx ON listings USING gist (location) WHERE location IS NOT NULL;

ALTER TABLE listing_revisions
    ADD COLUMN category_id text REFERENCES categories (id),
    ADD COLUMN listing_type text,
    ADD COLUMN price_model text,
    ADD COLUMN price_max_cdf bigint,
    ADD COLUMN price_unit text,
    ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN source_locale text,
    ADD COLUMN region_id text,
    ADD COLUMN location geography(Point, 4326),
    ADD COLUMN location_precision text;

ALTER TABLE listing_revisions
    ADD CONSTRAINT listing_revisions_listing_type_check CHECK (
        listing_type IS NULL OR listing_type IN (
            'SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME'
        )
    ),
    ADD CONSTRAINT listing_revisions_price_model_check CHECK (
        price_model IS NULL OR price_model IN ('FIXED', 'NEGOTIABLE', 'FROM', 'RANGE', 'ON_REQUEST', 'FREE', 'EXCHANGE')
    ),
    ADD CONSTRAINT listing_revisions_price_max_check CHECK (price_max_cdf IS NULL OR price_max_cdf >= 0),
    ADD CONSTRAINT listing_revisions_price_unit_check CHECK (
        price_unit IS NULL OR (price_period = 'PER_UNIT' AND price_unit ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,31}$')
    ),
    ADD CONSTRAINT listing_revisions_attributes_object_check CHECK (jsonb_typeof(attributes) = 'object'),
    ADD CONSTRAINT listing_revisions_source_locale_check CHECK (source_locale IS NULL OR source_locale ~ '^[a-z]{2}$'),
    ADD CONSTRAINT listing_revisions_location_precision_check CHECK (
        location_precision IS NULL OR location_precision IN ('EXACT', 'APPROXIMATE', 'HIDDEN')
    ),
    ADD CONSTRAINT listing_revisions_price_period_check CHECK (
        price_period IN ('ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT')
    ),
    ADD CONSTRAINT listing_revisions_price_shape_check CHECK (
        price_model IS NULL
        OR (price_model IN ('FIXED', 'NEGOTIABLE', 'FROM') AND price_cdf IS NOT NULL AND price_max_cdf IS NULL)
        OR (price_model = 'RANGE' AND price_cdf IS NOT NULL AND price_max_cdf IS NOT NULL AND price_max_cdf >= price_cdf)
        OR (price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE') AND price_cdf IS NULL AND price_max_cdf IS NULL)
    ),
    ADD CONSTRAINT listing_revisions_region_fkey FOREIGN KEY (region_id, city_id) REFERENCES regions (id, city_code);

ALTER TABLE listing_revisions DROP CONSTRAINT IF EXISTS listing_revisions_price_check;
ALTER TABLE listing_revisions ADD CONSTRAINT listing_revisions_price_check CHECK (
    price_model IS NOT NULL
    OR (price_on_request AND price_cdf IS NULL)
    OR (NOT price_on_request AND price_cdf IS NOT NULL)
);

CREATE INDEX listing_revisions_category_idx ON listing_revisions (city_id, category_id, status, created_at DESC)
    WHERE category_id IS NOT NULL;
