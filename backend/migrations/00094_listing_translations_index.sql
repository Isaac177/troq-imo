CREATE TABLE listing_translations (
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2}$'),
    title text NOT NULL CHECK (char_length(title) <= 200),
    description text NOT NULL DEFAULT '',
    origin text NOT NULL DEFAULT 'SELLER' CHECK (origin IN ('SELLER', 'MACHINE', 'STAFF')),
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (listing_id, locale)
);

CREATE INDEX listing_translations_locale_idx ON listing_translations (locale, origin);
CREATE INDEX listing_translations_review_queue_idx ON listing_translations (origin, created_at)
    WHERE reviewed_at IS NULL AND origin = 'MACHINE';

CREATE TABLE listing_revision_translations (
    revision_id text NOT NULL REFERENCES listing_revisions (id) ON DELETE CASCADE,
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2}$'),
    title text NOT NULL CHECK (char_length(title) <= 200),
    description text NOT NULL DEFAULT '',
    origin text NOT NULL DEFAULT 'SELLER' CHECK (origin IN ('SELLER', 'MACHINE', 'STAFF')),
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (revision_id, locale)
);

CREATE TABLE listing_attribute_index (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    attribute_key text NOT NULL CHECK (attribute_key ~ '^[a-z][a-z0-9_]{1,47}$'),
    value_text text,
    value_number numeric,
    value_number_max numeric,
    value_bool boolean,
    city_id text NOT NULL REFERENCES cities (code),
    category_id text NOT NULL REFERENCES categories (id),
    status text NOT NULL CHECK (status IN (
        'DRAFT', 'PENDING', 'LIVE', 'PAUSED', 'EXPIRED', 'REMOVED', 'REJECTED', 'CHANGES_REQUESTED'
    )),
    CONSTRAINT listing_attribute_index_value_check CHECK (
        num_nonnulls(value_text, value_number, value_number_max, value_bool) >= 1
    ),
    CONSTRAINT listing_attribute_index_range_check CHECK (
        value_number_max IS NULL OR value_number IS NULL OR value_number_max >= value_number
    )
);

CREATE UNIQUE INDEX listing_attribute_index_value_key
    ON listing_attribute_index (listing_id, attribute_key, COALESCE(value_text, ''));
CREATE INDEX listing_attribute_index_equality_idx
    ON listing_attribute_index (city_id, category_id, attribute_key, value_text)
    INCLUDE (listing_id, status)
    WHERE value_text IS NOT NULL;
CREATE INDEX listing_attribute_index_range_idx
    ON listing_attribute_index (attribute_key, value_number)
    INCLUDE (listing_id, value_number_max)
    WHERE value_number IS NOT NULL;
CREATE INDEX listing_attribute_index_bool_idx
    ON listing_attribute_index (city_id, category_id, attribute_key, value_bool)
    INCLUDE (listing_id, status)
    WHERE value_bool IS NOT NULL;

CREATE TABLE listing_promotions (
    id text PRIMARY KEY,
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    city_id text NOT NULL REFERENCES cities (code),
    promotion_type text NOT NULL CHECK (promotion_type IN ('BUMP', 'TOP', 'FEATURED', 'HIGHLIGHT', 'URGENT')),
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    price_paid_cdf bigint NOT NULL DEFAULT 0 CHECK (price_paid_cdf >= 0),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('SCHEDULED', 'ACTIVE', 'ENDED', 'CANCELLED')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at)
);

CREATE INDEX listing_promotions_listing_idx ON listing_promotions (listing_id, starts_at DESC);
CREATE INDEX listing_promotions_active_idx ON listing_promotions (city_id, promotion_type, ends_at)
    WHERE status = 'ACTIVE';

CREATE TABLE plan_category_limits (
    id text PRIMARY KEY,
    plan_id text NOT NULL REFERENCES plans (id),
    category_id text REFERENCES categories (id),
    active_limit integer NOT NULL CHECK (active_limit >= 0),
    weight numeric(6, 2) NOT NULL DEFAULT 1 CHECK (weight >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX plan_category_limits_plan_category_key
    ON plan_category_limits (plan_id, COALESCE(category_id, ''));
CREATE INDEX plan_category_limits_category_idx ON plan_category_limits (category_id) WHERE category_id IS NOT NULL;
