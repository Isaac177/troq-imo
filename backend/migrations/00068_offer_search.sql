CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE OR REPLACE FUNCTION immutable_unaccent(value text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT unaccent('unaccent'::regdictionary, value) $$;

CREATE TABLE offer_search (
    offer_id text PRIMARY KEY REFERENCES offers (id) ON DELETE CASCADE,
    vec tsvector NOT NULL,
    terms text NOT NULL
);

CREATE INDEX offer_search_vec_idx ON offer_search USING gin (vec);
CREATE INDEX offer_search_terms_idx ON offer_search USING gin (terms gin_trgm_ops);

CREATE OR REPLACE FUNCTION refresh_offer_search(target text) RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO offer_search (offer_id, vec, terms)
    SELECT
        o.id,
        setweight(to_tsvector('english', immutable_unaccent(o.title_en)), 'A')
        || setweight(to_tsvector('french', immutable_unaccent(o.title_fr)), 'A')
        || setweight(to_tsvector('simple', immutable_unaccent(o.title_en || ' ' || o.title_fr)), 'A')
        || setweight(to_tsvector('simple', immutable_unaccent(
            COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') || ' ' || COALESCE(p."nameEn", '') || ' ' || COALESCE(p."nameFr", '')
        )), 'B')
        || setweight(to_tsvector('english', immutable_unaccent(COALESCE(pt.name_en, '') || ' ' || k.name_en)), 'B')
        || setweight(to_tsvector('french', immutable_unaccent(COALESCE(pt.name_fr, '') || ' ' || k.name_fr)), 'B')
        || setweight(to_tsvector('english', immutable_unaccent(COALESCE(am.names_en, ''))), 'C')
        || setweight(to_tsvector('french', immutable_unaccent(COALESCE(am.names_fr, ''))), 'C')
        || setweight(to_tsvector('english', immutable_unaccent(o.description_en)), 'D')
        || setweight(to_tsvector('french', immutable_unaccent(o.description_fr)), 'D'),
        lower(immutable_unaccent(concat_ws(' ',
            o.title_en, o.title_fr,
            COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, ''),
            p."nameEn", p."nameFr", pt.name_en, pt.name_fr
        )))
    FROM offers o
    LEFT JOIN stay_properties p ON p.id = o.property_id
    LEFT JOIN property_types pt ON pt.code = COALESCE(o.property_type, p.property_type)
    JOIN offer_kinds k ON k.code = o.offer_kind
    LEFT JOIN LATERAL (
        SELECT string_agg(a."nameEn", ' ') AS names_en, string_agg(a."nameFr", ' ') AS names_fr
        FROM property_amenities a
        WHERE a.code IN (
            SELECT jsonb_array_elements_text(CASE WHEN o.property_id IS NULL THEN o.amenities ELSE p.amenities END)
        )
    ) am ON true
    WHERE o.id = target
    ON CONFLICT (offer_id) DO UPDATE SET vec = EXCLUDED.vec, terms = EXCLUDED.terms;
END
$$;

CREATE OR REPLACE FUNCTION offer_search_after_offer() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    PERFORM refresh_offer_search(NEW.id);
    RETURN NEW;
END
$$;

CREATE TRIGGER offers_search_refresh
    AFTER INSERT OR UPDATE OF title_en, title_fr, description_en, description_fr, neighborhood, property_type, property_id, offer_kind, amenities
    ON offers
    FOR EACH ROW EXECUTE FUNCTION offer_search_after_offer();

CREATE OR REPLACE FUNCTION offer_search_after_property() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    linked text;
BEGIN
    FOR linked IN SELECT id FROM offers WHERE property_id = NEW.id LOOP
        PERFORM refresh_offer_search(linked);
    END LOOP;
    RETURN NEW;
END
$$;

CREATE TRIGGER stay_properties_search_refresh
    AFTER UPDATE OF "nameEn", "nameFr", neighborhood, property_type, amenities
    ON stay_properties
    FOR EACH ROW EXECUTE FUNCTION offer_search_after_property();

CREATE OR REPLACE FUNCTION offer_search_token(token text) RETURNS tsquery
LANGUAGE sql STABLE PARALLEL SAFE
AS $$
    SELECT to_tsquery('english', token || ':*') || to_tsquery('french', token || ':*') || to_tsquery('simple', token || ':*')
$$;

CREATE OR REPLACE FUNCTION offer_search_query(tokens text[]) RETURNS tsquery
LANGUAGE plpgsql STABLE PARALLEL SAFE
AS $$
DECLARE
    token text;
    combined tsquery := ''::tsquery;
BEGIN
    FOREACH token IN ARRAY tokens LOOP
        IF token ~ '^[a-z0-9]+$' THEN
            combined := combined && offer_search_token(token);
        END IF;
    END LOOP;
    RETURN combined;
END
$$;

CREATE OR REPLACE FUNCTION offer_search_score(vec tsvector, terms text, query tsquery, tokens text[], published timestamptz) RETURNS real
LANGUAGE sql STABLE PARALLEL SAFE
AS $$
    SELECT ((ts_rank_cd(vec, query, 33) * 4
        + COALESCE((SELECT avg(word_similarity(token, terms)) FROM unnest(tokens) AS token), 0))
        * CASE
            WHEN published > now() - interval '7 days' THEN 1.25
            WHEN published > now() - interval '30 days' THEN 1.1
            ELSE 1.0
        END)::real
$$;

SELECT refresh_offer_search(id) FROM offers;
