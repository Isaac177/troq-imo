CREATE OR REPLACE FUNCTION immutable_unaccent(value text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, value) $$;

CREATE TABLE listing_term_stats (
    city_id text NOT NULL REFERENCES cities (code),
    term text NOT NULL CHECK (char_length(term) BETWEEN 3 AND 32),
    listing_count integer NOT NULL CHECK (listing_count > 0),
    PRIMARY KEY (city_id, term)
);

CREATE INDEX listing_term_stats_trgm_idx ON listing_term_stats USING gin (term gin_trgm_ops);
CREATE INDEX listing_term_stats_prefix_idx ON listing_term_stats (city_id, term text_pattern_ops);

CREATE INDEX category_translations_search_idx
    ON category_translations USING gin ((lower(immutable_unaccent(name))) gin_trgm_ops);
CREATE INDEX regions_name_en_search_idx ON regions USING gin ((lower(immutable_unaccent(name_en))) gin_trgm_ops);
CREATE INDEX regions_name_fr_search_idx ON regions USING gin ((lower(immutable_unaccent(name_fr))) gin_trgm_ops);

CREATE VIEW listing_suggestions AS
SELECT cc.city_code AS city_id,
       'CATEGORY'::text AS kind,
       c.id AS ref_id,
       ct.locale,
       ct.name AS label,
       lower(immutable_unaccent(ct.name)) AS norm,
       c.path,
       c.level::bigint AS weight
FROM categories c
JOIN category_translations ct ON ct.category_id = c.id
JOIN category_cities cc ON cc.category_id = c.id AND cc.enabled
WHERE c.status = 'ACTIVE'
UNION ALL
SELECT r.city_code, 'REGION', r.id, 'en', r.name_en, lower(immutable_unaccent(r.name_en)), NULL::text, 0::bigint
FROM regions r WHERE r.active
UNION ALL
SELECT r.city_code, 'REGION', r.id, 'fr', r.name_fr, lower(immutable_unaccent(r.name_fr)), NULL::text, 0::bigint
FROM regions r WHERE r.active
UNION ALL
SELECT t.city_id, 'TERM', t.term, 'und', t.term, t.term, NULL::text, t.listing_count::bigint
FROM listing_term_stats t;

CREATE FUNCTION listing_term_stats_refresh() RETURNS bigint
LANGUAGE plpgsql
AS $$
DECLARE
    total bigint;
BEGIN
    DELETE FROM listing_term_stats;
    INSERT INTO listing_term_stats (city_id, term, listing_count)
    SELECT s.city_id, w.term, count(DISTINCT s.listing_id)::integer
    FROM listing_search s
    CROSS JOIN LATERAL (
        SELECT DISTINCT word AS term
        FROM regexp_split_to_table(s.terms, '[^a-z0-9]+') AS word
        WHERE char_length(word) BETWEEN 3 AND 32
    ) w
    WHERE s.is_public
    GROUP BY s.city_id, w.term
    HAVING count(DISTINCT s.listing_id) >= 2;
    GET DIAGNOSTICS total = ROW_COUNT;
    RETURN total;
END
$$;

CREATE FUNCTION listing_search_maintenance() RETURNS TABLE (step text, affected bigint)
LANGUAGE plpgsql
AS $$
BEGIN
    step := 'sweep';
    affected := listing_search_sweep();
    RETURN NEXT;
    step := 'term_stats';
    affected := listing_term_stats_refresh();
    RETURN NEXT;
END
$$;

SELECT listing_search_rebuild();
SELECT listing_term_stats_refresh();
