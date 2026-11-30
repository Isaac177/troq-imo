ALTER TABLE offers ALTER COLUMN price_cdf DROP NOT NULL;

ALTER TABLE offers ADD COLUMN price_on_request boolean NOT NULL DEFAULT false;

ALTER TABLE offers ADD CONSTRAINT offers_price_on_request_check CHECK (
    (price_on_request AND price_cdf IS NULL)
    OR (NOT price_on_request AND price_cdf IS NOT NULL)
);

CREATE INDEX offers_price_on_request_idx ON offers (city_id, status) WHERE price_on_request;
CREATE INDEX offers_property_status_idx ON offers (property_id, status);
