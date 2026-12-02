CREATE FUNCTION listing_search_after_listing() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    PERFORM refresh_listing_search(NEW.id);
    RETURN NULL;
END
$$;

CREATE TRIGGER listings_search_projection
    AFTER INSERT OR UPDATE OF
        city_id, owner_id, property_id, category_id, listing_type, region_id, price_cdf, price_model, price_on_request,
        status, attributes, location, location_precision, published_at, title_en, title_fr, description_en, description_fr
    ON listings
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_listing();

CREATE FUNCTION listing_search_after_child() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    target text;
BEGIN
    target := CASE WHEN TG_OP = 'DELETE' THEN OLD.listing_id ELSE NEW.listing_id END;
    PERFORM refresh_listing_search(target);
    RETURN NULL;
END
$$;

CREATE TRIGGER listing_translations_search_projection
    AFTER INSERT OR UPDATE OR DELETE ON listing_translations
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_child();

CREATE TRIGGER listing_media_search_projection
    AFTER INSERT OR UPDATE OF status OR DELETE ON listing_media
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_child();

CREATE TRIGGER listing_promotions_search_projection
    AFTER INSERT OR UPDATE OR DELETE ON listing_promotions
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_child();

CREATE FUNCTION listing_search_after_owner() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    item record;
BEGIN
    FOR item IN SELECT id FROM listings WHERE owner_id = NEW.id LOOP
        PERFORM refresh_listing_search(item.id);
    END LOOP;
    RETURN NULL;
END
$$;

CREATE TRIGGER owners_search_projection
    AFTER UPDATE OF status, kind ON owners
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_owner();

CREATE FUNCTION listing_search_after_subscription() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    item record;
BEGIN
    FOR item IN SELECT id FROM listings WHERE owner_id = NEW.owner_id AND status = 'LIVE' LOOP
        PERFORM refresh_listing_search(item.id);
    END LOOP;
    RETURN NULL;
END
$$;

CREATE TRIGGER owner_plan_subscriptions_search_projection
    AFTER INSERT OR UPDATE OF status, plan_id, ends_at ON owner_plan_subscriptions
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_subscription();

CREATE FUNCTION listing_search_after_property() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    item record;
BEGIN
    FOR item IN SELECT id FROM listings WHERE property_id = NEW.id LOOP
        PERFORM refresh_listing_search(item.id);
    END LOOP;
    RETURN NULL;
END
$$;

CREATE TRIGGER stay_properties_search_projection
    AFTER UPDATE OF status, "verificationStatus" ON stay_properties
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_property();

CREATE FUNCTION listing_search_after_category() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    target_id text;
    target_path text;
BEGIN
    target_id := CASE WHEN TG_TABLE_NAME = 'categories' THEN NEW.id ELSE NEW.category_id END;
    SELECT path INTO target_path FROM categories WHERE id = target_id;
    IF target_path IS NOT NULL THEN
        PERFORM listing_search_rebuild(target_path);
    END IF;
    RETURN NULL;
END
$$;

CREATE TRIGGER categories_search_projection
    AFTER UPDATE OF status, path ON categories
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_category();

CREATE TRIGGER category_cities_search_projection
    AFTER INSERT OR UPDATE OF enabled ON category_cities
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_category();

CREATE FUNCTION listing_search_sweep() RETURNS bigint
LANGUAGE plpgsql
AS $$
DECLARE
    item record;
    total bigint := 0;
BEGIN
    FOR item IN
        SELECT s.listing_id FROM listing_search s
        WHERE s.is_public AND (
            (s.promotion_score > 0 AND NOT EXISTS (
                SELECT 1 FROM listing_promotions p
                WHERE p.listing_id = s.listing_id AND p.status = 'ACTIVE' AND p.starts_at <= now() AND p.ends_at > now()
            ))
            OR (s.plan_weight > 0 AND NOT EXISTS (
                SELECT 1 FROM listings l JOIN owner_plan_subscriptions o ON o.owner_id = l.owner_id
                WHERE l.id = s.listing_id AND o.status = 'ACTIVE' AND (o.ends_at IS NULL OR o.ends_at > now())
            ))
        )
        UNION
        SELECT p.listing_id FROM listing_promotions p
        JOIN listing_search s ON s.listing_id = p.listing_id
        WHERE p.status = 'ACTIVE' AND p.starts_at <= now() AND p.ends_at > now() AND s.promotion_score = 0
    LOOP
        PERFORM refresh_listing_search(item.listing_id);
        total := total + 1;
    END LOOP;
    RETURN total;
END
$$;
