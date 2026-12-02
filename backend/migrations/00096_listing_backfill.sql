CREATE FUNCTION listing_backfill_missing(rebuild boolean DEFAULT false) RETURNS TABLE (step text, affected bigint)
LANGUAGE plpgsql
AS $$
DECLARE
    changed bigint;
BEGIN
    UPDATE listings l SET
        category_id = m.category_id,
        listing_type = listing_type_for_legacy(l.offer_kind),
        price_model = listing_price_model_for_legacy(l.price_on_request, l.price_cdf),
        source_locale = listing_source_locale_for_legacy(l.title_en, l.title_fr, l.description_en, l.description_fr),
        region_id = m.region_id,
        attributes = listing_attributes_for_legacy(l),
        location = m.location,
        location_precision = CASE WHEN m.location IS NULL THEN NULL ELSE 'APPROXIMATE' END,
        contact_mode = listing_contact_mode_for_category(m.category_id)
    FROM (
        SELECT x.id,
               listing_category_for_legacy(COALESCE(x.property_type, sp.property_type), x.offer_kind) AS category_id,
               listing_legacy_region(x) AS region_id,
               listing_legacy_location(x) AS location
        FROM listings x
        LEFT JOIN stay_properties sp ON sp.id = x.property_id
        WHERE x.offer_kind IS NOT NULL AND (rebuild OR x.category_id IS NULL)
    ) m
    WHERE l.id = m.id;
    GET DIAGNOSTICS changed = ROW_COUNT;
    step := 'listings';
    affected := changed;
    RETURN NEXT;

    UPDATE listing_revisions r SET
        category_id = m.category_id,
        listing_type = listing_type_for_legacy(r.offer_kind),
        price_model = listing_price_model_for_legacy(r.price_on_request, r.price_cdf),
        source_locale = listing_source_locale_for_legacy(r.title_en, r.title_fr, r.description_en, r.description_fr),
        region_id = m.region_id,
        attributes = listing_attributes_for_legacy(r),
        location = m.location,
        location_precision = CASE WHEN m.location IS NULL THEN NULL ELSE 'APPROXIMATE' END
    FROM (
        SELECT x.id,
               listing_category_for_legacy(COALESCE(x.property_type, o.property_type, sp.property_type), x.offer_kind) AS category_id,
               listing_legacy_region(x) AS region_id,
               listing_legacy_location(x) AS location
        FROM listing_revisions x
        JOIN listings o ON o.id = x.listing_id
        LEFT JOIN stay_properties sp ON sp.id = o.property_id
        WHERE x.offer_kind IS NOT NULL AND (rebuild OR x.category_id IS NULL)
    ) m
    WHERE r.id = m.id;
    GET DIAGNOSTICS changed = ROW_COUNT;
    step := 'listing_revisions';
    affected := changed;
    RETURN NEXT;

    INSERT INTO listing_translations (listing_id, locale, title, description, origin, created_at, updated_at)
    SELECT l.id, v.locale, v.title, v.description, 'SELLER', l.created_at, l.updated_at
    FROM listings l
    CROSS JOIN LATERAL (VALUES
        ('en', l.title_en, l.description_en),
        ('fr', l.title_fr, l.description_fr)
    ) AS v(locale, title, description)
    WHERE l.offer_kind IS NOT NULL AND (btrim(v.title) <> '' OR btrim(v.description) <> '')
    ON CONFLICT (listing_id, locale) DO UPDATE
        SET title = EXCLUDED.title, description = EXCLUDED.description, updated_at = EXCLUDED.updated_at
        WHERE rebuild AND listing_translations.origin = 'SELLER';
    GET DIAGNOSTICS changed = ROW_COUNT;
    step := 'listing_translations';
    affected := changed;
    RETURN NEXT;

    INSERT INTO listing_revision_translations (revision_id, locale, title, description, origin, created_at, updated_at)
    SELECT r.id, v.locale, v.title, v.description, 'SELLER', r.created_at, r.updated_at
    FROM listing_revisions r
    CROSS JOIN LATERAL (VALUES
        ('en', r.title_en, r.description_en),
        ('fr', r.title_fr, r.description_fr)
    ) AS v(locale, title, description)
    WHERE r.offer_kind IS NOT NULL AND (btrim(v.title) <> '' OR btrim(v.description) <> '')
    ON CONFLICT (revision_id, locale) DO UPDATE
        SET title = EXCLUDED.title, description = EXCLUDED.description, updated_at = EXCLUDED.updated_at
        WHERE rebuild AND listing_revision_translations.origin = 'SELLER';
    GET DIAGNOSTICS changed = ROW_COUNT;
    step := 'listing_revision_translations';
    affected := changed;
    RETURN NEXT;

    IF rebuild THEN
        DELETE FROM listing_attribute_index i
        USING listings l
        WHERE i.listing_id = l.id AND l.offer_kind IS NOT NULL;
    END IF;

    INSERT INTO listing_attribute_index
        (listing_id, attribute_key, value_text, value_number, value_number_max, value_bool, city_id, category_id, status)
    SELECT l.id, e.attribute_key, e.value_text, e.value_number, e.value_number_max, e.value_bool, l.city_id, l.category_id, l.status
    FROM listings l
    CROSS JOIN LATERAL listing_attribute_index_entries(l.attributes) e
    WHERE l.offer_kind IS NOT NULL
      AND l.category_id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM listing_attribute_index i WHERE i.listing_id = l.id)
    ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS changed = ROW_COUNT;
    step := 'listing_attribute_index';
    affected := changed;
    RETURN NEXT;
END
$$;

SELECT * FROM listing_backfill_missing();
