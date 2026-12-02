CREATE TABLE listing_ranking_settings (
    key text PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9_]{1,47}$'),
    value numeric NOT NULL CHECK (value >= 0),
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO listing_ranking_settings (key, value) VALUES
    ('weight_text', 4),
    ('weight_similarity', 1),
    ('weight_quality', 1.5),
    ('weight_freshness', 1),
    ('weight_promotion', 2),
    ('weight_plan', 0.5),
    ('weight_proximity', 1),
    ('freshness_half_life_days', 14),
    ('proximity_scale_km', 10),
    ('promotion_top', 1),
    ('promotion_featured', 0.8),
    ('promotion_bump', 0.5),
    ('promotion_highlight', 0.3),
    ('promotion_urgent', 0.3),
    ('quality_photos_weight', 0.35),
    ('quality_attributes_weight', 0.3),
    ('quality_description_weight', 0.2),
    ('quality_seller_weight', 0.15),
    ('quality_photos_target', 6),
    ('quality_description_target', 300),
    ('quality_seller_verified', 1),
    ('quality_seller_business', 0.5)
ON CONFLICT (key) DO NOTHING;

CREATE FUNCTION listing_ranking_value(setting text, fallback numeric) RETURNS numeric
LANGUAGE sql STABLE
AS $$ SELECT COALESCE((SELECT value FROM listing_ranking_settings WHERE key = setting), fallback) $$;

CREATE FUNCTION listing_search_config(locale text) RETURNS regconfig
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
    SELECT CASE locale WHEN 'fr' THEN 'french'::regconfig WHEN 'en' THEN 'english'::regconfig ELSE 'simple'::regconfig END
$$;

CREATE TABLE listing_search (
    listing_id text PRIMARY KEY REFERENCES listings (id) ON DELETE CASCADE,
    city_id text NOT NULL REFERENCES cities (code),
    category_id text REFERENCES categories (id),
    category_path text,
    listing_type text,
    region_id text,
    region_ids text[] NOT NULL DEFAULT '{}',
    price_cdf numeric,
    status text NOT NULL,
    is_public boolean NOT NULL DEFAULT false,
    vec tsvector NOT NULL DEFAULT ''::tsvector,
    terms text NOT NULL DEFAULT '',
    location geography(Point, 4326),
    quality_score real NOT NULL DEFAULT 0 CHECK (quality_score >= 0 AND quality_score <= 1),
    promotion_score real NOT NULL DEFAULT 0 CHECK (promotion_score >= 0 AND promotion_score <= 1),
    plan_weight real NOT NULL DEFAULT 0 CHECK (plan_weight >= 0 AND plan_weight <= 1),
    seller_badge text CHECK (seller_badge IS NULL OR seller_badge IN ('VERIFIED', 'BUSINESS')),
    published_at timestamptz,
    refreshed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX listing_search_vec_idx ON listing_search USING gin (vec) WHERE is_public;
CREATE INDEX listing_search_terms_idx ON listing_search USING gin (terms gin_trgm_ops) WHERE is_public;
CREATE INDEX listing_search_category_idx
    ON listing_search (city_id, category_path text_pattern_ops, published_at DESC NULLS LAST) WHERE is_public;
CREATE INDEX listing_search_category_id_idx ON listing_search (city_id, category_id) WHERE is_public;
CREATE INDEX listing_search_type_idx ON listing_search (city_id, listing_type, published_at DESC NULLS LAST) WHERE is_public;
CREATE INDEX listing_search_price_idx ON listing_search (city_id, price_cdf) WHERE is_public;
CREATE INDEX listing_search_newest_idx ON listing_search (city_id, published_at DESC NULLS LAST, listing_id) WHERE is_public;
CREATE INDEX listing_search_region_idx ON listing_search USING gin (region_ids) WHERE is_public;
CREATE INDEX listing_search_location_idx ON listing_search USING gist (location) WHERE is_public AND location IS NOT NULL;

CREATE FUNCTION listing_search_token(token text) RETURNS tsquery
LANGUAGE sql STABLE PARALLEL SAFE
AS $$
    SELECT to_tsquery('english', token || ':*') || to_tsquery('french', token || ':*') || to_tsquery('simple', token || ':*')
$$;

CREATE FUNCTION listing_search_query(tokens text[]) RETURNS tsquery
LANGUAGE plpgsql STABLE PARALLEL SAFE
AS $$
DECLARE
    token text;
    combined tsquery := ''::tsquery;
BEGIN
    FOREACH token IN ARRAY tokens LOOP
        IF token ~ '^[a-z0-9]+$' THEN
            combined := combined && listing_search_token(token);
        END IF;
    END LOOP;
    RETURN combined;
END
$$;

CREATE FUNCTION listing_search_rank(vec tsvector, tokens text[]) RETURNS real
LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT ts_rank_cd(vec, listing_search_query(tokens), 33)::real $$;

CREATE FUNCTION listing_search_similarity(terms text, tokens text[]) RETURNS real
LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT COALESCE((SELECT avg(word_similarity(token, terms)) FROM unnest(tokens) AS token), 0)::real $$;
