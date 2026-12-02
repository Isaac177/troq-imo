CREATE FUNCTION listing_parity_report()
RETURNS TABLE (record_kind text, record_id text, check_name text, legacy_value text, new_value text)
LANGUAGE sql STABLE
AS $$
    WITH legacy AS (
        SELECT 'LISTING'::text AS kind, l.id AS id, l.city_id AS city_id, l.offer_kind AS offer_kind,
               COALESCE(l.property_type, sp.property_type) AS property_type,
               COALESCE(l.area_sqm, sp.area_sqm) AS area_sqm,
               COALESCE(l.plot_area_sqm, sp.plot_area_sqm) AS plot_area_sqm,
               COALESCE(l.bedrooms, sp.bedrooms) AS bedrooms,
               COALESCE(l.bathrooms, sp.bathrooms) AS bathrooms,
               COALESCE(l.rooms, sp.rooms) AS rooms,
               COALESCE(l.document_type, sp.document_type) AS document_type,
               COALESCE(l.pets_policy, sp."petsPolicy") AS pets_policy,
               COALESCE(l.smoking_policy, sp."smokingPolicy") AS smoking_policy,
               CASE WHEN l.property_id IS NULL THEN l.amenities ELSE sp.amenities END AS amenities,
               COALESCE(NULLIF(l.neighborhood, ''), sp.neighborhood, '') AS neighborhood,
               COALESCE(l.latitude, sp.latitude) AS latitude,
               COALESCE(l.longitude, sp.longitude) AS longitude,
               sp.floor_number, sp.total_floors, sp.year_built, sp.furnished_state, sp.building_condition,
               sp.water_supply, sp.electricity_supply, sp.has_guard, sp.has_fence, sp.has_camera, sp.fenced_plot,
               sp.parking_spaces, sp.road_access, sp.available_from, sp.deposit_months,
               l.price_on_request, l.price_cdf, l.title_en, l.title_fr, l.description_en, l.description_fr,
               l.category_id, l.listing_type, l.price_model, l.source_locale, l.region_id, l.location,
               l.location_precision, l.contact_mode, l.attributes,
               listing_attributes_for_legacy(l) AS expected_attributes,
               (SELECT t.title FROM listing_translations t WHERE t.listing_id = l.id AND t.locale = 'en') AS tr_en_title,
               (SELECT t.description FROM listing_translations t WHERE t.listing_id = l.id AND t.locale = 'en') AS tr_en_description,
               (SELECT t.title FROM listing_translations t WHERE t.listing_id = l.id AND t.locale = 'fr') AS tr_fr_title,
               (SELECT t.description FROM listing_translations t WHERE t.listing_id = l.id AND t.locale = 'fr') AS tr_fr_description,
               l.status AS listing_status,
               (SELECT string_agg(DISTINCT i.status, ',') FROM listing_attribute_index i WHERE i.listing_id = l.id) AS index_status,
               CASE WHEN l.category_id IS NULL THEN 0
                    ELSE (SELECT count(*) FROM listing_attribute_index_entries(l.attributes)) END AS index_expected,
               (SELECT count(*) FROM listing_attribute_index i WHERE i.listing_id = l.id) AS index_actual
        FROM listings l
        LEFT JOIN stay_properties sp ON sp.id = l.property_id
        WHERE l.offer_kind IS NOT NULL
        UNION ALL
        SELECT 'REVISION'::text, r.id, r.city_id, r.offer_kind,
               COALESCE(r.property_type, o.property_type, sp.property_type),
               COALESCE(r.area_sqm, sp.area_sqm),
               COALESCE(r.plot_area_sqm, sp.plot_area_sqm),
               COALESCE(r.bedrooms, sp.bedrooms),
               COALESCE(r.bathrooms, sp.bathrooms),
               COALESCE(r.rooms, sp.rooms),
               COALESCE(r.document_type, sp.document_type),
               COALESCE(r.pets_policy, sp."petsPolicy"),
               COALESCE(r.smoking_policy, sp."smokingPolicy"),
               CASE WHEN o.property_id IS NULL THEN r.amenities ELSE sp.amenities END,
               COALESCE(NULLIF(r.neighborhood, ''), sp.neighborhood, ''),
               COALESCE(r.latitude, sp.latitude),
               COALESCE(r.longitude, sp.longitude),
               sp.floor_number, sp.total_floors, sp.year_built, sp.furnished_state, sp.building_condition,
               sp.water_supply, sp.electricity_supply, sp.has_guard, sp.has_fence, sp.has_camera, sp.fenced_plot,
               sp.parking_spaces, sp.road_access, sp.available_from, sp.deposit_months,
               r.price_on_request, r.price_cdf, r.title_en, r.title_fr, r.description_en, r.description_fr,
               r.category_id, r.listing_type, r.price_model, r.source_locale, r.region_id, r.location,
               r.location_precision, NULL::text, r.attributes,
               listing_attributes_for_legacy(r),
               (SELECT t.title FROM listing_revision_translations t WHERE t.revision_id = r.id AND t.locale = 'en'),
               (SELECT t.description FROM listing_revision_translations t WHERE t.revision_id = r.id AND t.locale = 'en'),
               (SELECT t.title FROM listing_revision_translations t WHERE t.revision_id = r.id AND t.locale = 'fr'),
               (SELECT t.description FROM listing_revision_translations t WHERE t.revision_id = r.id AND t.locale = 'fr'),
               NULL::text, NULL::text, 0::bigint, 0::bigint
        FROM listing_revisions r
        JOIN listings o ON o.id = r.listing_id
        LEFT JOIN stay_properties sp ON sp.id = o.property_id
        WHERE r.offer_kind IS NOT NULL
    )
    SELECT g.kind, g.id, c.check_name, c.legacy_value, c.new_value
    FROM legacy g
    CROSS JOIN LATERAL (VALUES
        ('CATEGORY', listing_category_for_legacy(g.property_type, g.offer_kind), g.category_id),
        ('LISTING_TYPE', listing_type_for_legacy(g.offer_kind), g.listing_type),
        ('PRICE_MODEL', listing_price_model_for_legacy(g.price_on_request, g.price_cdf), g.price_model),
        ('PRICE_SHAPE', (g.price_cdf IS NULL)::text, (g.price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE'))::text),
        ('SOURCE_LOCALE', listing_source_locale_for_legacy(g.title_en, g.title_fr, g.description_en, g.description_fr), g.source_locale),
        ('REGION', listing_region_for_legacy(g.city_id, g.neighborhood), g.region_id),
        ('LOCATION_LATITUDE', trim_scale(g.latitude)::text, trim_scale(round(ST_Y(g.location::geometry)::numeric, 6))::text),
        ('LOCATION_LONGITUDE', trim_scale(g.longitude)::text, trim_scale(round(ST_X(g.location::geometry)::numeric, 6))::text),
        ('LOCATION_PRECISION', CASE WHEN g.latitude IS NOT NULL THEN 'APPROXIMATE' END, g.location_precision),
        ('CONTACT_MODE', CASE WHEN g.kind = 'LISTING' THEN listing_contact_mode_for_category(g.category_id) END, g.contact_mode),
        ('ATTRIBUTES_STALE', g.expected_attributes::text, g.attributes::text),
        ('AREA_M2', trim_scale(g.area_sqm)::text, trim_scale((g.attributes ->> 'area_m2')::numeric)::text),
        ('PLOT_AREA_M2', trim_scale(g.plot_area_sqm)::text, trim_scale((g.attributes ->> 'plot_area_m2')::numeric)::text),
        ('BEDROOMS', g.bedrooms::text, g.attributes ->> 'bedrooms'),
        ('BATHROOMS', g.bathrooms::text, g.attributes ->> 'bathrooms'),
        ('ROOMS', g.rooms::text, g.attributes ->> 'rooms'),
        ('DOCUMENT_TYPE', g.document_type::text, g.attributes ->> 'document_type'),
        ('PETS_POLICY', g.pets_policy::text, g.attributes ->> 'pets_policy'),
        ('SMOKING_POLICY', g.smoking_policy::text, g.attributes ->> 'smoking_policy'),
        ('AMENITIES',
            (SELECT string_agg(DISTINCT a, ',' ORDER BY a) FROM jsonb_array_elements_text(g.amenities) a),
            (SELECT string_agg(DISTINCT a, ',' ORDER BY a) FROM jsonb_array_elements_text(COALESCE(g.attributes -> 'amenities', '[]'::jsonb)) a)),
        ('FLOOR', g.floor_number::text, g.attributes ->> 'floor'),
        ('TOTAL_FLOORS', g.total_floors::text, g.attributes ->> 'total_floors'),
        ('YEAR_BUILT', g.year_built::text, g.attributes ->> 'year_built'),
        ('FURNISHED_STATE', g.furnished_state::text, g.attributes ->> 'furnished_state'),
        ('BUILDING_CONDITION', g.building_condition::text, g.attributes ->> 'building_condition'),
        ('WATER_SUPPLY', g.water_supply::text, g.attributes ->> 'water_supply'),
        ('ELECTRICITY_SUPPLY', g.electricity_supply::text, g.attributes ->> 'electricity_supply'),
        ('HAS_GUARD', g.has_guard::text, g.attributes ->> 'has_guard'),
        ('HAS_FENCE', g.has_fence::text, g.attributes ->> 'has_fence'),
        ('HAS_CAMERA', g.has_camera::text, g.attributes ->> 'has_camera'),
        ('FENCED_PLOT', g.fenced_plot::text, g.attributes ->> 'fenced_plot'),
        ('PARKING_SPACES', g.parking_spaces::text, g.attributes ->> 'parking_spaces'),
        ('ROAD_ACCESS', g.road_access::text, g.attributes ->> 'road_access'),
        ('AVAILABLE_FROM', g.available_from::text, g.attributes ->> 'available_from'),
        ('DEPOSIT_MONTHS', trim_scale(g.deposit_months)::text, trim_scale((g.attributes ->> 'deposit_months')::numeric)::text),
        ('TITLE_EN', CASE WHEN btrim(g.title_en) <> '' OR btrim(g.description_en) <> '' THEN g.title_en END, g.tr_en_title),
        ('DESCRIPTION_EN', CASE WHEN btrim(g.title_en) <> '' OR btrim(g.description_en) <> '' THEN g.description_en END, g.tr_en_description),
        ('TITLE_FR', CASE WHEN btrim(g.title_fr) <> '' OR btrim(g.description_fr) <> '' THEN g.title_fr END, g.tr_fr_title),
        ('DESCRIPTION_FR', CASE WHEN btrim(g.title_fr) <> '' OR btrim(g.description_fr) <> '' THEN g.description_fr END, g.tr_fr_description),
        ('INDEX_STATUS', CASE WHEN g.index_actual > 0 THEN g.listing_status END, g.index_status),
        ('INDEX_ROWS', g.index_expected::text, g.index_actual::text)
    ) AS c(check_name, legacy_value, new_value)
    WHERE c.legacy_value IS DISTINCT FROM c.new_value
    UNION ALL
    SELECT g.kind, g.id, 'CATEGORY_UNMAPPED',
           concat_ws(' ', 'property_type=' || COALESCE(g.property_type, 'NULL'), 'offer_kind=' || COALESCE(g.offer_kind, 'NULL')),
           NULL
    FROM legacy g
    WHERE g.category_id IS NULL
    ORDER BY 1, 2, 3
$$;

CREATE FUNCTION listing_backfill_counts() RETURNS TABLE (group_name text, item text, total bigint)
LANGUAGE sql STABLE
AS $$
    SELECT 'category'::text, COALESCE(c.path, 'UNMAPPED'), count(*)
    FROM listings l
    LEFT JOIN categories c ON c.id = l.category_id
    GROUP BY 2
    UNION ALL
    SELECT 'listing_type', COALESCE(l.listing_type, 'UNMAPPED'), count(*)
    FROM listings l
    GROUP BY 2
    UNION ALL
    SELECT 'status', l.status, count(*)
    FROM listings l
    GROUP BY 2
    UNION ALL
    SELECT 'revision_category', COALESCE(c.path, 'UNMAPPED'), count(*)
    FROM listing_revisions r
    LEFT JOIN categories c ON c.id = r.category_id
    GROUP BY 2
    UNION ALL
    SELECT 'total', 'listings', count(*) FROM listings
    UNION ALL
    SELECT 'total', 'listing_revisions', count(*) FROM listing_revisions
    UNION ALL
    SELECT 'total', 'listing_translations', count(*) FROM listing_translations
    UNION ALL
    SELECT 'total', 'listing_revision_translations', count(*) FROM listing_revision_translations
    UNION ALL
    SELECT 'total', 'listing_attribute_index', count(*) FROM listing_attribute_index
    ORDER BY 1, 2
$$;
