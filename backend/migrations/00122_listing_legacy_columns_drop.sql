CREATE TABLE archive_listing_legacy AS
SELECT l.id AS listing_id, l.city_id, to_jsonb(l) AS data, now() AS archived_at
FROM listings l;
ALTER TABLE archive_listing_legacy ADD PRIMARY KEY (listing_id);

CREATE TABLE archive_listing_revision_legacy AS
SELECT r.id AS revision_id, r.listing_id, r.city_id, to_jsonb(r) AS data, now() AS archived_at
FROM listing_revisions r;
ALTER TABLE archive_listing_revision_legacy ADD PRIMARY KEY (revision_id);

UPDATE listing_revisions r SET
    category_id = COALESCE(r.category_id, l.category_id),
    listing_type = COALESCE(r.listing_type, l.listing_type),
    source_locale = COALESCE(r.source_locale, l.source_locale),
    region_id = COALESCE(r.region_id, l.region_id),
    location = COALESCE(r.location, l.location),
    location_precision = COALESCE(r.location_precision, l.location_precision),
    price_model = COALESCE(r.price_model, listing_price_model_for_legacy(r.price_on_request, r.price_cdf))
FROM listings l
WHERE l.id = r.listing_id
  AND (r.category_id IS NULL OR r.listing_type IS NULL OR r.source_locale IS NULL OR r.price_model IS NULL);

UPDATE listing_revisions r SET attributes = listing_attributes_for_legacy(r) || r.attributes;
UPDATE listings l SET attributes = listing_attributes_for_legacy(l) || l.attributes;

INSERT INTO listing_translations (listing_id, locale, title, description, origin, created_at, updated_at)
SELECT l.id, v.locale, v.title, v.description, 'SELLER', l.created_at, l.updated_at
FROM listings l
CROSS JOIN LATERAL (VALUES ('en', l.title_en, l.description_en), ('fr', l.title_fr, l.description_fr)) AS v(locale, title, description)
WHERE btrim(v.title) <> '' OR btrim(v.description) <> ''
ON CONFLICT (listing_id, locale) DO NOTHING;

INSERT INTO listing_revision_translations (revision_id, locale, title, description, origin)
SELECT r.id, v.locale, v.title, v.description, 'SELLER'
FROM listing_revisions r
CROSS JOIN LATERAL (VALUES ('en', r.title_en, r.description_en), ('fr', r.title_fr, r.description_fr)) AS v(locale, title, description)
WHERE btrim(v.title) <> '' OR btrim(v.description) <> ''
ON CONFLICT (revision_id, locale) DO NOTHING;

DROP FUNCTION listing_backfill_missing(boolean);
DROP FUNCTION listing_backfill_counts();
DROP FUNCTION listing_parity_report();
DROP FUNCTION listing_attributes_for_legacy(listings);
DROP FUNCTION listing_attributes_for_legacy(listing_revisions);
DROP FUNCTION listing_legacy_region(listings);
DROP FUNCTION listing_legacy_region(listing_revisions);
DROP FUNCTION listing_legacy_location(listings);
DROP FUNCTION listing_legacy_location(listing_revisions);
DROP FUNCTION listing_attributes_compose(text, text, numeric, numeric, smallint, smallint, smallint, text, jsonb, text, text, text, text, text, text, text);

DO $$
DECLARE
    source text;
BEGIN
    SELECT pg_get_functiondef(p.oid) INTO source
    FROM pg_proc p
    WHERE p.proname = 'refresh_listing_search' AND p.pronamespace = current_schema()::regnamespace;
    source := regexp_replace(source, E'\\n\\s*WHEN l\\.price_model IS NULL AND l\\.price_on_request THEN NULL', '', 'g');
    IF source ~ 'price_on_request' THEN
        RAISE EXCEPTION 'refresh_listing_search still references price_on_request';
    END IF;
    EXECUTE source;
END
$$;

DROP TRIGGER listings_search_projection ON listings;
CREATE TRIGGER listings_search_projection
    AFTER INSERT OR UPDATE OF city_id, owner_id, property_id, category_id, listing_type, region_id, price_cdf, price_model, status, attributes, location, location_precision, published_at, title_en, title_fr, description_en, description_fr
    ON listings
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_listing();

ALTER TABLE listings
    DROP COLUMN area_sqm,
    DROP COLUMN plot_area_sqm,
    DROP COLUMN bedrooms,
    DROP COLUMN bathrooms,
    DROP COLUMN rooms,
    DROP COLUMN document_type,
    DROP COLUMN amenities,
    DROP COLUMN house_rules_en,
    DROP COLUMN house_rules_fr,
    DROP COLUMN pets_policy,
    DROP COLUMN smoking_policy,
    DROP COLUMN neighborhood,
    DROP COLUMN address_line,
    DROP COLUMN property_type,
    DROP COLUMN price_on_request;

ALTER TABLE listing_revisions
    DROP COLUMN area_sqm,
    DROP COLUMN plot_area_sqm,
    DROP COLUMN bedrooms,
    DROP COLUMN bathrooms,
    DROP COLUMN rooms,
    DROP COLUMN document_type,
    DROP COLUMN amenities,
    DROP COLUMN house_rules_en,
    DROP COLUMN house_rules_fr,
    DROP COLUMN pets_policy,
    DROP COLUMN smoking_policy,
    DROP COLUMN neighborhood,
    DROP COLUMN address_line,
    DROP COLUMN property_type,
    DROP COLUMN price_on_request;

ALTER TABLE listing_engagement RENAME TO archive_listing_engagement;
