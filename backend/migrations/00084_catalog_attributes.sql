CREATE TABLE option_sets (
    id text PRIMARY KEY,
    key text NOT NULL UNIQUE CHECK (key ~ '^[a-z][a-z0-9_]{1,63}$'),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RETIRED')),
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE options (
    id text PRIMARY KEY,
    option_set_id text NOT NULL REFERENCES option_sets (id),
    parent_option_id text REFERENCES options (id),
    code text NOT NULL CHECK (code ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$'),
    position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RETIRED')),
    meta jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(meta) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (option_set_id, code)
);

CREATE INDEX options_set_parent_idx ON options (option_set_id, parent_option_id, position, code);

CREATE TABLE option_translations (
    option_id text NOT NULL REFERENCES options (id),
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
    label text NOT NULL CHECK (char_length(btrim(label)) BETWEEN 1 AND 160),
    PRIMARY KEY (option_id, locale)
);

CREATE INDEX option_translations_label_idx ON option_translations (locale, lower(label) text_pattern_ops);

CREATE TABLE attribute_groups (
    id text PRIMARY KEY,
    key text NOT NULL UNIQUE CHECK (key ~ '^[a-z][a-z0-9_]{1,47}$'),
    position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RETIRED')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE attribute_group_translations (
    group_id text NOT NULL REFERENCES attribute_groups (id),
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
    label text NOT NULL CHECK (char_length(btrim(label)) BETWEEN 1 AND 120),
    PRIMARY KEY (group_id, locale)
);

CREATE TABLE attribute_definitions (
    id text PRIMARY KEY,
    key text NOT NULL UNIQUE CHECK (key ~ '^[a-z][a-z0-9_]{1,47}$'),
    group_key text NOT NULL REFERENCES attribute_groups (key),
    value_type text NOT NULL CHECK (value_type IN (
        'TEXT', 'LONG_TEXT', 'INTEGER', 'DECIMAL', 'BOOLEAN', 'CHOICE', 'MULTI_CHOICE', 'DATE',
        'YEAR', 'PHONE', 'URL', 'MONEY_CDF', 'RANGE_INTEGER', 'RANGE_MONEY_CDF'
    )),
    unit text CHECK (unit IS NULL OR unit IN (
        'm2', 'm', 'km', 'cc', 'kg', 'g', 'l', 'ml', 'hp', 'gb', 'inch', 'hour', 'year', 'month', 'day',
        'w', 'wh', 'va', 'kva', 'pct'
    )),
    option_set_id text REFERENCES option_sets (id),
    depends_on_key text CHECK (depends_on_key IS NULL OR depends_on_key ~ '^[a-z][a-z0-9_]{1,47}$'),
    min_value double precision,
    max_value double precision,
    step_value double precision CHECK (step_value IS NULL OR step_value > 0),
    max_length integer CHECK (max_length IS NULL OR max_length BETWEEN 1 AND 20000),
    pattern text CHECK (pattern IS NULL OR char_length(pattern) <= 200),
    filterable text NOT NULL DEFAULT 'NONE' CHECK (filterable IN ('NONE', 'EQUALS', 'MULTI', 'RANGE', 'BOOLEAN')),
    searchable_weight smallint NOT NULL DEFAULT 0 CHECK (searchable_weight BETWEEN 0 AND 10),
    sortable boolean NOT NULL DEFAULT false,
    sensitive boolean NOT NULL DEFAULT false,
    fact boolean NOT NULL DEFAULT false,
    ai_hint text CHECK (ai_hint IS NULL OR char_length(ai_hint) <= 600),
    position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RETIRED')),
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((value_type IN ('CHOICE', 'MULTI_CHOICE')) = (option_set_id IS NOT NULL)),
    CHECK (min_value IS NULL OR max_value IS NULL OR min_value <= max_value),
    CHECK (depends_on_key IS NULL OR value_type IN ('CHOICE', 'MULTI_CHOICE'))
);

CREATE INDEX attribute_definitions_group_idx ON attribute_definitions (group_key, position, key);
CREATE INDEX attribute_definitions_option_set_idx ON attribute_definitions (option_set_id) WHERE option_set_id IS NOT NULL;

CREATE TABLE attribute_translations (
    attribute_id text NOT NULL REFERENCES attribute_definitions (id),
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
    label text NOT NULL CHECK (char_length(btrim(label)) BETWEEN 1 AND 120),
    help text CHECK (help IS NULL OR char_length(help) <= 300),
    PRIMARY KEY (attribute_id, locale)
);

CREATE TABLE category_attributes (
    id text PRIMARY KEY,
    category_id text NOT NULL REFERENCES categories (id),
    attribute_id text REFERENCES attribute_definitions (id),
    group_key text REFERENCES attribute_groups (key),
    position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
    required text NOT NULL DEFAULT 'NEVER' CHECK (required IN ('ALWAYS', 'ON_PUBLISH', 'NEVER')),
    show_on_card boolean NOT NULL DEFAULT false,
    card_position smallint CHECK (card_position IS NULL OR card_position BETWEEN 1 AND 3),
    show_on_detail boolean NOT NULL DEFAULT true,
    filter_position integer CHECK (filter_position IS NULL OR filter_position >= 0),
    excluded boolean NOT NULL DEFAULT false,
    overrides jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(overrides) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((attribute_id IS NULL) <> (group_key IS NULL)),
    CHECK (NOT show_on_card OR card_position IS NOT NULL)
);

CREATE UNIQUE INDEX category_attributes_attribute_idx ON category_attributes (category_id, attribute_id) WHERE attribute_id IS NOT NULL;
CREATE UNIQUE INDEX category_attributes_group_idx ON category_attributes (category_id, group_key) WHERE group_key IS NOT NULL;
CREATE INDEX category_attributes_attribute_lookup_idx ON category_attributes (attribute_id) WHERE attribute_id IS NOT NULL;
CREATE INDEX category_attributes_group_lookup_idx ON category_attributes (group_key) WHERE group_key IS NOT NULL;
