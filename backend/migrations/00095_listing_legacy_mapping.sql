CREATE FUNCTION listing_category_for_legacy(property_type text, offer_kind text) RETURNS text
LANGUAGE sql STABLE PARALLEL SAFE
AS $$
    SELECT c.id
    FROM categories c
    WHERE c.path = CASE
        WHEN offer_kind = 'rent_nightly' THEN CASE property_type
            WHEN 'HOUSE' THEN 'travel-stays/stay-houses'
            WHEN 'VILLA' THEN 'travel-stays/stay-houses'
            WHEN 'APARTMENT' THEN 'travel-stays/stay-apartments'
            WHEN 'STUDIO' THEN 'travel-stays/stay-apartments'
            WHEN 'ROOM' THEN 'travel-stays/stay-guest-houses'
            WHEN 'GUEST_HOUSE' THEN 'travel-stays/stay-guest-houses'
        END
        ELSE CASE property_type
            WHEN 'PLOT' THEN 'real-estate/land'
            WHEN 'HOUSE' THEN 'real-estate/houses'
            WHEN 'VILLA' THEN 'real-estate/houses'
            WHEN 'APARTMENT' THEN 'real-estate/apartments'
            WHEN 'ROOM' THEN 'real-estate/rooms-studios'
            WHEN 'STUDIO' THEN 'real-estate/rooms-studios'
            WHEN 'GUEST_HOUSE' THEN 'real-estate/houses'
        END
    END
$$;

CREATE FUNCTION listing_type_for_legacy(offer_kind text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
    SELECT CASE offer_kind
        WHEN 'sale' THEN 'SELL'
        WHEN 'rent_long' THEN 'RENT_LONG'
        WHEN 'rent_nightly' THEN 'RENT_SHORT'
    END
$$;

CREATE FUNCTION listing_price_model_for_legacy(price_on_request boolean, price_cdf bigint) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
    SELECT CASE
        WHEN price_on_request THEN 'ON_REQUEST'
        WHEN price_cdf IS NOT NULL THEN 'FIXED'
    END
$$;

CREATE FUNCTION listing_source_locale_for_legacy(title_en text, title_fr text, description_en text, description_fr text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
    SELECT CASE
        WHEN fr.size > 0 AND en.size > 0 THEN CASE WHEN fr.size >= en.size THEN 'fr' ELSE 'en' END
        WHEN en.size > 0 THEN 'en'
        ELSE 'fr'
    END
    FROM
        (SELECT char_length(btrim(COALESCE(title_en, ''))) + char_length(btrim(COALESCE(description_en, ''))) AS size) en,
        (SELECT char_length(btrim(COALESCE(title_fr, ''))) + char_length(btrim(COALESCE(description_fr, ''))) AS size) fr
$$;

CREATE FUNCTION listing_place_key(value text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$
    SELECT lower(immutable_unaccent(regexp_replace(btrim(value), '\s+', ' ', 'g')))
$$;

CREATE FUNCTION listing_region_for_legacy(city_id text, neighborhood text) RETURNS text
LANGUAGE sql STABLE PARALLEL SAFE
AS $$
    WITH q AS (
        SELECT listing_place_key(regexp_replace(btrim(neighborhood), '\s*,\s*(goma|kinshasa|kin)\s*$', '', 'i')) AS key
        WHERE neighborhood IS NOT NULL AND btrim(neighborhood) <> ''
    ), m AS (
        SELECT r.id, CASE r.level WHEN 'NEIGHBORHOOD' THEN 1 WHEN 'COMMUNE' THEN 2 ELSE 3 END AS tier
        FROM regions r
        JOIN q ON q.key <> ''
        WHERE r.city_code = city_id
          AND r.active
          AND (
              listing_place_key(r.name_en) = q.key
              OR listing_place_key(r.name_fr) = q.key
              OR r.slug = btrim(regexp_replace(q.key, '[^a-z0-9]+', '-', 'g'), '-')
              OR EXISTS (SELECT 1 FROM unnest(r.aliases) AS al(name) WHERE listing_place_key(al.name) = q.key)
          )
    )
    SELECT CASE WHEN count(*) = 1 THEN min(id) END
    FROM m
    WHERE tier = (SELECT min(tier) FROM m)
$$;

CREATE FUNCTION listing_contact_mode_for_category(category_id text) RETURNS text
LANGUAGE sql STABLE PARALLEL SAFE
AS $$
    SELECT a.contact_mode
    FROM categories t
    JOIN categories a ON a.contact_mode IS NOT NULL AND (t.path = a.path OR t.path LIKE a.path || '/%')
    WHERE t.id = category_id
    ORDER BY a.level DESC
    LIMIT 1
$$;

CREATE FUNCTION listing_attributes_compose(
    in_property_id text,
    in_city_id text,
    in_area_sqm numeric,
    in_plot_area_sqm numeric,
    in_bedrooms smallint,
    in_bathrooms smallint,
    in_rooms smallint,
    in_document_type text,
    in_amenities jsonb,
    in_house_rules_en text,
    in_house_rules_fr text,
    in_pets_policy text,
    in_smoking_policy text,
    in_neighborhood text,
    in_address_line text,
    in_source_locale text
) RETURNS jsonb
LANGUAGE sql STABLE
AS $$
    SELECT jsonb_strip_nulls(jsonb_build_object(
        'area_m2', COALESCE(in_area_sqm, sp.area_sqm),
        'plot_area_m2', COALESCE(in_plot_area_sqm, sp.plot_area_sqm),
        'bedrooms', COALESCE(in_bedrooms, sp.bedrooms),
        'bathrooms', COALESCE(in_bathrooms, sp.bathrooms),
        'rooms', COALESCE(in_rooms, sp.rooms),
        'document_type', (
            SELECT o.code FROM options o
            WHERE o.option_set_id = 'optset-document_types' AND o.code = COALESCE(in_document_type, sp.document_type)
        ),
        'pets_policy', COALESCE(in_pets_policy, sp."petsPolicy"),
        'smoking_policy', COALESCE(in_smoking_policy, sp."smokingPolicy"),
        'amenities', (
            SELECT jsonb_agg(d.code ORDER BY d.ord)
            FROM (
                SELECT DISTINCT ON (a.code) a.code, a.ord
                FROM jsonb_array_elements_text(CASE WHEN in_property_id IS NULL THEN in_amenities ELSE sp.amenities END)
                    WITH ORDINALITY AS a(code, ord)
                WHERE EXISTS (SELECT 1 FROM options o WHERE o.option_set_id = 'optset-amenities' AND o.code = a.code)
                ORDER BY a.code, a.ord
            ) d
        ),
        'floor', sp.floor_number,
        'total_floors', sp.total_floors,
        'year_built', sp.year_built,
        'furnished_state', sp.furnished_state,
        'building_condition', sp.building_condition,
        'water_supply', sp.water_supply,
        'electricity_supply', sp.electricity_supply,
        'has_guard', sp.has_guard,
        'has_fence', sp.has_fence,
        'has_camera', sp.has_camera,
        'fenced_plot', sp.fenced_plot,
        'parking_spaces', sp.parking_spaces,
        'road_access', sp.road_access,
        'available_from', sp.available_from,
        'deposit_months', sp.deposit_months,
        'house_rules', NULLIF(btrim(CASE WHEN in_source_locale = 'en'
            THEN COALESCE(NULLIF(in_house_rules_en, ''), sp."houseRulesEn", NULLIF(in_house_rules_fr, ''), sp."houseRulesFr")
            ELSE COALESCE(NULLIF(in_house_rules_fr, ''), sp."houseRulesFr", NULLIF(in_house_rules_en, ''), sp."houseRulesEn")
        END), ''),
        'address_note', NULLIF(left(concat_ws(', ',
            NULLIF(btrim(COALESCE(NULLIF(in_address_line, ''), sp."addressLine", '')), ''),
            CASE WHEN btrim(nb.value) <> '' AND listing_region_for_legacy(in_city_id, nb.value) IS NULL THEN btrim(nb.value) END
        ), 200), '')
    ))
    FROM (SELECT 1) one
    LEFT JOIN stay_properties sp ON sp.id = in_property_id
    CROSS JOIN LATERAL (SELECT COALESCE(NULLIF(in_neighborhood, ''), sp.neighborhood, '') AS value) nb
$$;

CREATE FUNCTION listing_attributes_for_legacy(l listings) RETURNS jsonb
LANGUAGE sql STABLE
AS $$
    SELECT listing_attributes_compose(
        l.property_id, l.city_id, l.area_sqm, l.plot_area_sqm, l.bedrooms, l.bathrooms, l.rooms,
        l.document_type, l.amenities, l.house_rules_en, l.house_rules_fr, l.pets_policy, l.smoking_policy,
        l.neighborhood, l.address_line,
        listing_source_locale_for_legacy(l.title_en, l.title_fr, l.description_en, l.description_fr)
    )
$$;

CREATE FUNCTION listing_attributes_for_legacy(r listing_revisions) RETURNS jsonb
LANGUAGE sql STABLE
AS $$
    SELECT listing_attributes_compose(
        o.property_id, r.city_id, r.area_sqm, r.plot_area_sqm, r.bedrooms, r.bathrooms, r.rooms,
        r.document_type, r.amenities, r.house_rules_en, r.house_rules_fr, r.pets_policy, r.smoking_policy,
        r.neighborhood, r.address_line,
        listing_source_locale_for_legacy(r.title_en, r.title_fr, r.description_en, r.description_fr)
    )
    FROM listings o
    WHERE o.id = r.listing_id
$$;

CREATE FUNCTION listing_legacy_region(l listings) RETURNS text
LANGUAGE sql STABLE
AS $$
    SELECT listing_region_for_legacy(l.city_id, COALESCE(NULLIF(l.neighborhood, ''), sp.neighborhood))
    FROM (SELECT 1) one
    LEFT JOIN stay_properties sp ON sp.id = l.property_id
$$;

CREATE FUNCTION listing_legacy_region(r listing_revisions) RETURNS text
LANGUAGE sql STABLE
AS $$
    SELECT listing_region_for_legacy(r.city_id, COALESCE(NULLIF(r.neighborhood, ''), sp.neighborhood))
    FROM listings o
    LEFT JOIN stay_properties sp ON sp.id = o.property_id
    WHERE o.id = r.listing_id
$$;

CREATE FUNCTION listing_legacy_location(l listings) RETURNS geography
LANGUAGE sql STABLE
AS $$
    SELECT CASE
        WHEN l.latitude IS NOT NULL AND l.longitude IS NOT NULL
            THEN ST_SetSRID(ST_MakePoint(l.longitude::float8, l.latitude::float8), 4326)::geography
        WHEN sp.latitude IS NOT NULL AND sp.longitude IS NOT NULL
            THEN ST_SetSRID(ST_MakePoint(sp.longitude::float8, sp.latitude::float8), 4326)::geography
    END
    FROM (SELECT 1) one
    LEFT JOIN stay_properties sp ON sp.id = l.property_id
$$;

CREATE FUNCTION listing_legacy_location(r listing_revisions) RETURNS geography
LANGUAGE sql STABLE
AS $$
    SELECT CASE
        WHEN r.latitude IS NOT NULL AND r.longitude IS NOT NULL
            THEN ST_SetSRID(ST_MakePoint(r.longitude::float8, r.latitude::float8), 4326)::geography
        WHEN sp.latitude IS NOT NULL AND sp.longitude IS NOT NULL
            THEN ST_SetSRID(ST_MakePoint(sp.longitude::float8, sp.latitude::float8), 4326)::geography
    END
    FROM listings o
    LEFT JOIN stay_properties sp ON sp.id = o.property_id
    WHERE o.id = r.listing_id
$$;

CREATE FUNCTION listing_attribute_index_entries(attrs jsonb)
RETURNS TABLE (attribute_key text, value_text text, value_number numeric, value_number_max numeric, value_bool boolean)
LANGUAGE sql STABLE
AS $$
    SELECT d.key, v.value_text, v.value_number, v.value_number_max, v.value_bool
    FROM jsonb_each(attrs) e
    JOIN attribute_definitions d ON d.key = e.key AND d.filterable <> 'NONE'
    CROSS JOIN LATERAL (
        SELECT e.value #>> '{}' AS value_text, NULL::numeric AS value_number, NULL::numeric AS value_number_max, NULL::boolean AS value_bool
        WHERE d.value_type IN ('CHOICE', 'TEXT', 'LONG_TEXT', 'PHONE', 'URL') AND jsonb_typeof(e.value) = 'string'
        UNION ALL
        SELECT t.item, NULL, NULL, NULL
        FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(e.value) = 'array' THEN e.value ELSE '[]'::jsonb END) AS t(item)
        WHERE d.value_type = 'MULTI_CHOICE'
        UNION ALL
        SELECT NULL, (e.value #>> '{}')::numeric, NULL, NULL
        WHERE d.value_type IN ('INTEGER', 'DECIMAL', 'YEAR', 'MONEY_CDF') AND jsonb_typeof(e.value) = 'number'
        UNION ALL
        SELECT NULL, NULL, NULL, (e.value #>> '{}')::boolean
        WHERE d.value_type = 'BOOLEAN' AND jsonb_typeof(e.value) = 'boolean'
        UNION ALL
        SELECT e.value #>> '{}', ((e.value #>> '{}')::date - DATE '1970-01-01')::numeric, NULL, NULL
        WHERE d.value_type = 'DATE' AND jsonb_typeof(e.value) = 'string' AND (e.value #>> '{}') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
        UNION ALL
        SELECT NULL, (e.value ->> 'min')::numeric, (e.value ->> 'max')::numeric, NULL
        WHERE d.value_type IN ('RANGE_INTEGER', 'RANGE_MONEY_CDF') AND jsonb_typeof(e.value) = 'object'
            AND (e.value ->> 'min') IS NOT NULL
    ) v
$$;
