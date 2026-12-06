ALTER TABLE listings
    ADD COLUMN price_usd bigint,
    ADD COLUMN price_max_usd bigint;

ALTER TABLE listing_revisions
    ADD COLUMN price_usd bigint,
    ADD COLUMN price_max_usd bigint;

ALTER TABLE listing_search ADD COLUMN price_usd numeric;

ALTER TABLE listings
    ADD CONSTRAINT listings_price_usd_check CHECK (price_usd IS NULL OR price_usd >= 0),
    ADD CONSTRAINT listings_price_max_usd_check CHECK (price_max_usd IS NULL OR price_max_usd >= 0);

ALTER TABLE listing_revisions
    ADD CONSTRAINT listing_revisions_price_usd_check CHECK (price_usd IS NULL OR price_usd >= 0),
    ADD CONSTRAINT listing_revisions_price_max_usd_check CHECK (price_max_usd IS NULL OR price_max_usd >= 0);

ALTER TABLE listings DROP CONSTRAINT listings_price_shape_check;
ALTER TABLE listings ADD CONSTRAINT listings_price_shape_check CHECK (
    price_model IS NULL
    OR (price_model IN ('FIXED', 'FROM')
        AND num_nonnulls(price_cdf, price_usd) = 1
        AND price_max_cdf IS NULL AND price_max_usd IS NULL)
    OR (price_model = 'NEGOTIABLE'
        AND num_nonnulls(price_cdf, price_usd) <= 1
        AND price_max_cdf IS NULL AND price_max_usd IS NULL)
    OR (price_model = 'RANGE' AND (
        (price_cdf IS NOT NULL AND price_max_cdf IS NOT NULL AND price_max_cdf >= price_cdf
            AND price_usd IS NULL AND price_max_usd IS NULL)
        OR (price_usd IS NOT NULL AND price_max_usd IS NOT NULL AND price_max_usd >= price_usd
            AND price_cdf IS NULL AND price_max_cdf IS NULL)))
    OR (price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE')
        AND num_nonnulls(price_cdf, price_usd, price_max_cdf, price_max_usd) = 0)
);

ALTER TABLE listing_revisions DROP CONSTRAINT listing_revisions_price_shape_check;
ALTER TABLE listing_revisions ADD CONSTRAINT listing_revisions_price_shape_check CHECK (
    price_model IS NULL
    OR (price_model IN ('FIXED', 'FROM')
        AND num_nonnulls(price_cdf, price_usd) = 1
        AND price_max_cdf IS NULL AND price_max_usd IS NULL)
    OR (price_model = 'NEGOTIABLE'
        AND num_nonnulls(price_cdf, price_usd) <= 1
        AND price_max_cdf IS NULL AND price_max_usd IS NULL)
    OR (price_model = 'RANGE' AND (
        (price_cdf IS NOT NULL AND price_max_cdf IS NOT NULL AND price_max_cdf >= price_cdf
            AND price_usd IS NULL AND price_max_usd IS NULL)
        OR (price_usd IS NOT NULL AND price_max_usd IS NOT NULL AND price_max_usd >= price_usd
            AND price_cdf IS NULL AND price_max_cdf IS NULL)))
    OR (price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE')
        AND num_nonnulls(price_cdf, price_usd, price_max_cdf, price_max_usd) = 0)
);

CREATE FUNCTION listing_search_fill_usd() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    SELECT CASE WHEN l.price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE') THEN NULL ELSE l.price_usd::numeric END
    INTO NEW.price_usd
    FROM listings l WHERE l.id = NEW.listing_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER listing_search_usd_fill
    BEFORE INSERT OR UPDATE ON listing_search
    FOR EACH ROW EXECUTE FUNCTION listing_search_fill_usd();

CREATE INDEX listing_search_price_usd_idx ON listing_search (city_id, price_usd) WHERE is_public;

DROP TRIGGER listings_search_projection ON listings;
CREATE TRIGGER listings_search_projection
    AFTER INSERT OR UPDATE OF city_id, owner_id, property_id, category_id, listing_type, region_id,
        price_cdf, price_usd, price_model, status, attributes, location, location_precision, published_at
    ON listings
    FOR EACH ROW EXECUTE FUNCTION listing_search_after_listing();
