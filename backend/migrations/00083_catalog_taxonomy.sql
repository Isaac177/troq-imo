CREATE TABLE catalog_state (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    revision bigint NOT NULL DEFAULT 1
);

INSERT INTO catalog_state (singleton) VALUES (true) ON CONFLICT DO NOTHING;

CREATE FUNCTION catalog_bump_revision() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE catalog_state SET revision = revision + 1;
    RETURN NULL;
END;
$$;

CREATE TABLE categories (
    id text PRIMARY KEY,
    parent_id text REFERENCES categories (id),
    slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    level smallint NOT NULL CHECK (level BETWEEN 1 AND 4),
    path text NOT NULL UNIQUE CHECK (path ~ '^[a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)*$'),
    position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
    icon text NOT NULL DEFAULT 'Tag' CHECK (icon ~ '^[A-Za-z0-9]+$'),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'HIDDEN', 'RETIRED')),
    listing_types text[] CHECK (listing_types <@ ARRAY['SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME']::text[]),
    price_models text[] CHECK (price_models <@ ARRAY['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE', 'ON_REQUEST', 'FREE', 'EXCHANGE']::text[]),
    price_periods text[] CHECK (price_periods <@ ARRAY['ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT']::text[]),
    expiry_days integer CHECK (expiry_days IS NULL OR expiry_days BETWEEN 1 AND 365),
    photos_min integer CHECK (photos_min IS NULL OR photos_min BETWEEN 0 AND 100),
    photos_max integer CHECK (photos_max IS NULL OR photos_max BETWEEN 0 AND 100),
    moderation_level text CHECK (moderation_level IS NULL OR moderation_level IN ('LIGHT', 'STANDARD', 'STRICT')),
    contact_mode text CHECK (contact_mode IS NULL OR contact_mode IN ('REVEAL', 'REVEAL_SIGNED_IN', 'IN_APP', 'APPLY')),
    seller_types text[] CHECK (seller_types <@ ARRAY['INDIVIDUAL', 'BUSINESS']::text[]),
    allows_wanted boolean,
    vertical_modules text[] CHECK (vertical_modules <@ ARRAY['RESERVATIONS', 'APPLICATIONS', 'QUOTES', 'APPOINTMENTS', 'VEHICLE_CHECKS']::text[]),
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((parent_id IS NULL) = (level = 1)),
    CHECK (photos_min IS NULL OR photos_max IS NULL OR photos_min <= photos_max),
    CHECK (
        parent_id IS NOT NULL OR (
            listing_types IS NOT NULL AND price_models IS NOT NULL AND price_periods IS NOT NULL
            AND expiry_days IS NOT NULL AND photos_min IS NOT NULL AND photos_max IS NOT NULL
            AND moderation_level IS NOT NULL AND contact_mode IS NOT NULL AND seller_types IS NOT NULL
            AND allows_wanted IS NOT NULL AND vertical_modules IS NOT NULL
        )
    )
);

CREATE UNIQUE INDEX categories_sibling_slug_idx ON categories (COALESCE(parent_id, ''), slug);
CREATE INDEX categories_parent_position_idx ON categories (parent_id, position, id);
CREATE INDEX categories_path_prefix_idx ON categories (path text_pattern_ops);
CREATE INDEX categories_status_idx ON categories (status);

CREATE TABLE category_cities (
    category_id text NOT NULL REFERENCES categories (id),
    city_code text NOT NULL REFERENCES cities (code),
    enabled boolean NOT NULL DEFAULT true,
    PRIMARY KEY (category_id, city_code)
);

CREATE INDEX category_cities_city_idx ON category_cities (city_code, category_id) WHERE enabled;

CREATE TABLE category_translations (
    category_id text NOT NULL REFERENCES categories (id),
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
    name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
    short_name text CHECK (short_name IS NULL OR char_length(short_name) <= 60),
    description text CHECK (description IS NULL OR char_length(description) <= 600),
    seo_title text CHECK (seo_title IS NULL OR char_length(seo_title) <= 120),
    seo_description text CHECK (seo_description IS NULL OR char_length(seo_description) <= 300),
    PRIMARY KEY (category_id, locale)
);

CREATE TABLE category_rules (
    id text PRIMARY KEY,
    category_id text NOT NULL REFERENCES categories (id),
    rule_type text NOT NULL CHECK (rule_type IN (
        'BANNED_WORD', 'PROHIBITED_ITEM', 'PRICE_ANOMALY', 'TICKET_FACE_VALUE',
        'CONTACT_IN_TEXT', 'DUPLICATE_CHECK', 'POSTING_VELOCITY', 'VERIFICATION_REQUIRED'
    )),
    locale text CHECK (locale IS NULL OR locale ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
    value_text text CHECK (value_text IS NULL OR char_length(value_text) BETWEEN 1 AND 160),
    min_value double precision,
    max_value double precision,
    action text NOT NULL DEFAULT 'FLAG' CHECK (action IN ('REJECT', 'FLAG', 'ALLOW')),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
    position integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (rule_type <> 'BANNED_WORD' OR (locale IS NOT NULL AND value_text IS NOT NULL)),
    CHECK (rule_type NOT IN ('PROHIBITED_ITEM', 'CONTACT_IN_TEXT', 'DUPLICATE_CHECK', 'VERIFICATION_REQUIRED') OR value_text IS NOT NULL),
    CHECK (rule_type <> 'PRICE_ANOMALY' OR (min_value IS NOT NULL AND max_value IS NOT NULL AND min_value < max_value)),
    CHECK (rule_type <> 'TICKET_FACE_VALUE' OR max_value IS NOT NULL),
    CHECK (rule_type <> 'POSTING_VELOCITY' OR (value_text IS NOT NULL AND max_value IS NOT NULL))
);

CREATE UNIQUE INDEX category_rules_natural_key_idx
    ON category_rules (category_id, rule_type, COALESCE(locale, ''), COALESCE(value_text, ''));
CREATE INDEX category_rules_type_idx ON category_rules (rule_type, category_id);

CREATE TABLE category_rule_translations (
    rule_id text NOT NULL REFERENCES category_rules (id) ON DELETE CASCADE,
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
    label text NOT NULL CHECK (char_length(btrim(label)) BETWEEN 1 AND 200),
    PRIMARY KEY (rule_id, locale)
);
