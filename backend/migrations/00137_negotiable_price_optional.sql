ALTER TABLE listings DROP CONSTRAINT listings_price_shape_check;
ALTER TABLE listings ADD CONSTRAINT listings_price_shape_check CHECK (
    price_model IS NULL
    OR (price_model IN ('FIXED', 'FROM') AND price_cdf IS NOT NULL AND price_max_cdf IS NULL)
    OR (price_model = 'NEGOTIABLE' AND price_max_cdf IS NULL)
    OR (price_model = 'RANGE' AND price_cdf IS NOT NULL AND price_max_cdf IS NOT NULL AND price_max_cdf >= price_cdf)
    OR (price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE') AND price_cdf IS NULL AND price_max_cdf IS NULL)
);

ALTER TABLE listing_revisions DROP CONSTRAINT listing_revisions_price_shape_check;
ALTER TABLE listing_revisions ADD CONSTRAINT listing_revisions_price_shape_check CHECK (
    price_model IS NULL
    OR (price_model IN ('FIXED', 'FROM') AND price_cdf IS NOT NULL AND price_max_cdf IS NULL)
    OR (price_model = 'NEGOTIABLE' AND price_max_cdf IS NULL)
    OR (price_model = 'RANGE' AND price_cdf IS NOT NULL AND price_max_cdf IS NOT NULL AND price_max_cdf >= price_cdf)
    OR (price_model IN ('ON_REQUEST', 'FREE', 'EXCHANGE') AND price_cdf IS NULL AND price_max_cdf IS NULL)
);
