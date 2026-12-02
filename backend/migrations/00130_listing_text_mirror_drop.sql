CREATE TABLE archive_listing_text_mirror AS
SELECT id, title_en, title_fr, description_en, description_fr, latitude, longitude, now() AS archived_at
FROM listings;
ALTER TABLE archive_listing_text_mirror ADD PRIMARY KEY (id);

CREATE TABLE archive_listing_revision_text_mirror AS
SELECT id, title_en, title_fr, description_en, description_fr, latitude, longitude, now() AS archived_at
FROM listing_revisions;
ALTER TABLE archive_listing_revision_text_mirror ADD PRIMARY KEY (id);

CREATE FUNCTION listing_title(item listings, loc text) RETURNS text
LANGUAGE sql STABLE
AS $$
    SELECT COALESCE(
        NULLIF((SELECT t.title FROM listing_translations t WHERE t.listing_id = item.id AND t.locale = loc), ''),
        (SELECT t.title FROM listing_translations t WHERE t.listing_id = item.id AND t.locale = item.source_locale),
        ''
    )
$$;

CREATE FUNCTION listing_description(item listings, loc text) RETURNS text
LANGUAGE sql STABLE
AS $$
    SELECT COALESCE(
        CASE WHEN EXISTS (
            SELECT 1 FROM listing_translations t WHERE t.listing_id = item.id AND t.locale = loc AND t.title <> ''
        ) THEN (SELECT t.description FROM listing_translations t WHERE t.listing_id = item.id AND t.locale = loc) END,
        (SELECT t.description FROM listing_translations t WHERE t.listing_id = item.id AND t.locale = item.source_locale),
        ''
    )
$$;

CREATE FUNCTION revision_title(item listing_revisions, loc text) RETURNS text
LANGUAGE sql STABLE
AS $$
    SELECT COALESCE(
        NULLIF((SELECT t.title FROM listing_revision_translations t WHERE t.revision_id = item.id AND t.locale = loc), ''),
        (SELECT t.title FROM listing_revision_translations t WHERE t.revision_id = item.id AND t.locale = item.source_locale),
        ''
    )
$$;

DROP TRIGGER listings_search_projection ON listings;

DO $$
DECLARE
    definition text;
BEGIN
    definition := pg_get_functiondef('refresh_listing_search(text)'::regprocedure);
    definition := regexp_replace(definition, E'    IF l\\.title_en <> .*?\\n    END IF;\\n\\n', '', 's');
    IF definition ~ 'title_en|description_en' THEN
        RAISE EXCEPTION 'refresh_listing_search still reads the text mirror';
    END IF;
    EXECUTE definition;
END
$$;

CREATE TRIGGER listings_search_projection
    AFTER INSERT OR UPDATE OF city_id, owner_id, property_id, category_id, listing_type, region_id, price_cdf,
        price_model, status, attributes, location, location_precision, published_at
    ON listings
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_listing();

DROP FUNCTION IF EXISTS listing_source_locale_for_legacy(text, text, text, text);
DROP FUNCTION IF EXISTS listing_category_for_legacy(text, text);
DROP FUNCTION IF EXISTS listing_price_model_for_legacy(boolean, bigint);
DROP FUNCTION IF EXISTS listing_region_for_legacy(text, text);

ALTER TABLE listings
    DROP COLUMN title_en, DROP COLUMN title_fr, DROP COLUMN description_en, DROP COLUMN description_fr,
    DROP COLUMN latitude, DROP COLUMN longitude;
ALTER TABLE listing_revisions
    DROP COLUMN title_en, DROP COLUMN title_fr, DROP COLUMN description_en, DROP COLUMN description_fr,
    DROP COLUMN latitude, DROP COLUMN longitude;
