CREATE FUNCTION listing_search_quality(
    photo_count integer, required_total integer, required_filled integer, description_length integer, badge text
) RETURNS real
LANGUAGE sql STABLE
AS $$
    SELECT LEAST(1, GREATEST(0,
        listing_ranking_value('quality_photos_weight', 0.35)
            * LEAST(1, photo_count / GREATEST(listing_ranking_value('quality_photos_target', 6), 1))
        + listing_ranking_value('quality_attributes_weight', 0.3)
            * CASE WHEN required_total = 0 THEN 1 ELSE required_filled::numeric / required_total END
        + listing_ranking_value('quality_description_weight', 0.2)
            * LEAST(1, description_length / GREATEST(listing_ranking_value('quality_description_target', 300), 1))
        + listing_ranking_value('quality_seller_weight', 0.15)
            * CASE badge
                WHEN 'VERIFIED' THEN listing_ranking_value('quality_seller_verified', 1)
                WHEN 'BUSINESS' THEN listing_ranking_value('quality_seller_business', 0.5)
                ELSE 0
              END
    ))::real
$$;

CREATE FUNCTION refresh_listing_search(target text) RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
    l listings%ROWTYPE;
    cat categories%ROWTYPE;
    item record;
    vector tsvector := ''::tsvector;
    titles text := '';
    category_names text := '';
    region_names text := '';
    leaf_names text := '';
    attribute_terms text := '';
    piece text;
    weight_letter "char";
    description_length integer := 0;
    photo_count integer := 0;
    required_total integer := 0;
    required_filled integer := 0;
    region_chain text[] := '{}';
    badge text;
    owner_active boolean := false;
    property_ok boolean := true;
    category_ok boolean := true;
    plan numeric := 0;
    promotion numeric := 0;
    price numeric;
    point geography(Point, 4326);
BEGIN
    SELECT * INTO l FROM listings WHERE id = target;
    IF NOT FOUND THEN
        DELETE FROM listing_search WHERE listing_id = target;
        RETURN;
    END IF;

    IF l.category_id IS NOT NULL THEN
        SELECT * INTO cat FROM categories WHERE id = l.category_id;
        SELECT COALESCE(string_agg(ct.name, ' '), '') INTO category_names
        FROM categories a JOIN category_translations ct ON ct.category_id = a.id
        WHERE cat.path = a.path OR cat.path LIKE a.path || '/%';
        SELECT COALESCE(string_agg(ct.name, ' '), '') INTO leaf_names
        FROM category_translations ct WHERE ct.category_id = cat.id;
        category_ok := NOT EXISTS (
            SELECT 1 FROM categories a WHERE (cat.path = a.path OR cat.path LIKE a.path || '/%') AND a.status <> 'ACTIVE'
        ) AND EXISTS (
            SELECT 1 FROM category_cities cc WHERE cc.category_id = cat.id AND cc.city_code = l.city_id AND cc.enabled
        );
        SELECT count(*) FILTER (WHERE l.attributes ? d.key AND jsonb_typeof(l.attributes -> d.key) <> 'null'), count(*)
        INTO required_filled, required_total
        FROM attribute_definitions d
        WHERE d.status = 'ACTIVE' AND d.id IN (
            SELECT ca.attribute_id FROM category_attributes ca JOIN categories a ON a.id = ca.category_id
            WHERE (cat.path = a.path OR cat.path LIKE a.path || '/%')
              AND ca.attribute_id IS NOT NULL AND NOT ca.excluded AND ca.required <> 'NEVER'
            UNION
            SELECT d2.id FROM category_attributes ca JOIN categories a ON a.id = ca.category_id
            JOIN attribute_definitions d2 ON d2.group_key = ca.group_key
            WHERE (cat.path = a.path OR cat.path LIKE a.path || '/%')
              AND ca.group_key IS NOT NULL AND NOT ca.excluded AND ca.required <> 'NEVER'
        );
    END IF;

    FOR item IN SELECT locale, title, description FROM listing_translations WHERE listing_id = target LOOP
        vector := vector
            || setweight(to_tsvector(listing_search_config(item.locale), immutable_unaccent(item.title)), 'A')
            || setweight(to_tsvector('simple', immutable_unaccent(item.title)), 'A')
            || setweight(to_tsvector(listing_search_config(item.locale), immutable_unaccent(left(item.description, 4000))), 'D');
        titles := titles || ' ' || item.title;
        description_length := GREATEST(description_length, char_length(item.description));
    END LOOP;

    IF l.title_en <> '' OR l.title_fr <> '' THEN
        vector := vector
            || setweight(to_tsvector('english', immutable_unaccent(l.title_en)), 'A')
            || setweight(to_tsvector('french', immutable_unaccent(l.title_fr)), 'A')
            || setweight(to_tsvector('simple', immutable_unaccent(l.title_en || ' ' || l.title_fr)), 'A')
            || setweight(to_tsvector('english', immutable_unaccent(left(l.description_en, 4000))), 'D')
            || setweight(to_tsvector('french', immutable_unaccent(left(l.description_fr, 4000))), 'D');
        titles := titles || ' ' || l.title_en || ' ' || l.title_fr;
        description_length := GREATEST(description_length, char_length(l.description_en), char_length(l.description_fr));
    END IF;

    IF l.region_id IS NOT NULL THEN
        WITH RECURSIVE up AS (
            SELECT id, parent_id, name_en, name_fr, aliases FROM regions WHERE id = l.region_id
            UNION ALL
            SELECT r.id, r.parent_id, r.name_en, r.name_fr, r.aliases FROM regions r JOIN up ON r.id = up.parent_id
        )
        SELECT COALESCE(array_agg(id), '{}'), COALESCE(string_agg(concat_ws(' ', name_en, name_fr, array_to_string(aliases, ' ')), ' '), '')
        INTO region_chain, region_names FROM up;
    END IF;

    FOR item IN
        SELECT d.searchable_weight AS weight, d.value_type, d.option_set_id, e.value
        FROM jsonb_each(l.attributes) e
        JOIN attribute_definitions d ON d.key = e.key
        WHERE d.status = 'ACTIVE' AND d.searchable_weight > 0 AND NOT d.sensitive
    LOOP
        weight_letter := CASE WHEN item.weight >= 8 THEN 'A' WHEN item.weight >= 5 THEN 'B' WHEN item.weight >= 3 THEN 'C' ELSE 'D' END;
        piece := NULL;
        IF item.value_type = 'CHOICE' THEN
            SELECT string_agg(ot.label, ' ') INTO piece
            FROM options o JOIN option_translations ot ON ot.option_id = o.id
            WHERE o.option_set_id = item.option_set_id AND o.code = item.value #>> '{}';
        ELSIF item.value_type = 'MULTI_CHOICE' AND jsonb_typeof(item.value) = 'array' THEN
            SELECT string_agg(ot.label, ' ') INTO piece
            FROM options o JOIN option_translations ot ON ot.option_id = o.id
            WHERE o.option_set_id = item.option_set_id AND o.code IN (SELECT jsonb_array_elements_text(item.value));
        ELSIF item.value_type IN ('TEXT', 'LONG_TEXT') AND jsonb_typeof(item.value) = 'string' THEN
            piece := left(item.value #>> '{}', 2000);
            vector := vector
                || setweight(to_tsvector('english', immutable_unaccent(piece)), weight_letter)
                || setweight(to_tsvector('french', immutable_unaccent(piece)), weight_letter);
        END IF;
        IF piece IS NOT NULL THEN
            vector := vector || setweight(to_tsvector('simple', immutable_unaccent(piece)), weight_letter);
            IF item.weight >= 3 AND item.value_type IN ('CHOICE', 'MULTI_CHOICE') THEN
                attribute_terms := attribute_terms || ' ' || piece;
            END IF;
        END IF;
    END LOOP;

    vector := vector
        || setweight(to_tsvector('simple', immutable_unaccent(category_names)), 'B')
        || setweight(to_tsvector('simple', immutable_unaccent(region_names)), 'B');

    SELECT count(*) INTO photo_count FROM listing_media WHERE listing_id = target AND status = 'READY';

    SELECT h.status = 'ACTIVE',
           CASE WHEN p."verificationStatus" = 'VERIFIED' THEN 'VERIFIED' WHEN h.kind = 'BUSINESS' THEN 'BUSINESS' END,
           (p.id IS NOT NULL OR l.property_id IS NULL) AND (p.status IS NULL OR p.status NOT IN ('SUSPENDED', 'ARCHIVED'))
    INTO owner_active, badge, property_ok
    FROM owners h LEFT JOIN stay_properties p ON p.id = l.property_id
    WHERE h.id = l.owner_id;

    SELECT COALESCE(max(CASE WHEN NOT pl.is_free THEN 1 ELSE 0 END), 0) INTO plan
    FROM owner_plan_subscriptions s JOIN plans pl ON pl.id = s.plan_id
    WHERE s.owner_id = l.owner_id AND s.status = 'ACTIVE' AND (s.ends_at IS NULL OR s.ends_at > now());

    SELECT COALESCE(LEAST(1, sum(CASE promotion_type
        WHEN 'TOP' THEN listing_ranking_value('promotion_top', 1)
        WHEN 'FEATURED' THEN listing_ranking_value('promotion_featured', 0.8)
        WHEN 'BUMP' THEN listing_ranking_value('promotion_bump', 0.5)
        WHEN 'HIGHLIGHT' THEN listing_ranking_value('promotion_highlight', 0.3)
        ELSE listing_ranking_value('promotion_urgent', 0.3)
    END)), 0) INTO promotion
    FROM listing_promotions
    WHERE listing_id = target AND status = 'ACTIVE' AND starts_at <= now() AND ends_at > now();

    price := CASE
        WHEN l.price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE') THEN NULL
        WHEN l.price_model IS NULL AND l.price_on_request THEN NULL
        ELSE l.price_cdf
    END;
    point := CASE WHEN l.location_precision = 'HIDDEN' THEN NULL ELSE l.location END;

    INSERT INTO listing_search (
        listing_id, city_id, category_id, category_path, listing_type, region_id, region_ids, price_cdf, status, is_public,
        vec, terms, location, quality_score, promotion_score, plan_weight, seller_badge, published_at, refreshed_at
    ) VALUES (
        l.id, l.city_id, l.category_id, cat.path, l.listing_type, l.region_id, region_chain, price, l.status,
        l.status = 'LIVE' AND COALESCE(owner_active, false) AND COALESCE(property_ok, true) AND category_ok,
        vector,
        left(lower(immutable_unaccent(btrim(concat_ws(' ', titles, leaf_names, region_names, attribute_terms)))), 600),
        point,
        listing_search_quality(photo_count, required_total, required_filled, description_length, badge),
        promotion::real, plan::real, badge, l.published_at, now()
    )
    ON CONFLICT (listing_id) DO UPDATE SET
        city_id = EXCLUDED.city_id, category_id = EXCLUDED.category_id, category_path = EXCLUDED.category_path,
        listing_type = EXCLUDED.listing_type, region_id = EXCLUDED.region_id, region_ids = EXCLUDED.region_ids,
        price_cdf = EXCLUDED.price_cdf, status = EXCLUDED.status, is_public = EXCLUDED.is_public, vec = EXCLUDED.vec,
        terms = EXCLUDED.terms, location = EXCLUDED.location, quality_score = EXCLUDED.quality_score,
        promotion_score = EXCLUDED.promotion_score, plan_weight = EXCLUDED.plan_weight, seller_badge = EXCLUDED.seller_badge,
        published_at = EXCLUDED.published_at, refreshed_at = EXCLUDED.refreshed_at;
END
$$;

CREATE FUNCTION listing_search_rebuild(batch_filter text DEFAULT NULL) RETURNS bigint
LANGUAGE plpgsql
AS $$
DECLARE
    item record;
    total bigint := 0;
BEGIN
    FOR item IN
        SELECT l.id FROM listings l
        LEFT JOIN categories c ON c.id = l.category_id
        WHERE batch_filter IS NULL OR c.path = batch_filter OR c.path LIKE batch_filter || '/%'
    LOOP
        PERFORM refresh_listing_search(item.id);
        total := total + 1;
    END LOOP;
    RETURN total;
END
$$;
