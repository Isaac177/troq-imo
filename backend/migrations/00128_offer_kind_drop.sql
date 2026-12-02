CREATE TABLE archive_offer_kinds AS SELECT * FROM offer_kinds;
CREATE TABLE archive_city_offer_kinds AS SELECT * FROM city_offer_kinds;
CREATE TABLE archive_property_type_offer_kinds AS SELECT * FROM property_type_offer_kinds;
CREATE TABLE archive_listing_offer_kind AS
SELECT id, offer_kind, now() AS archived_at FROM listings WHERE offer_kind IS NOT NULL;
CREATE TABLE archive_listing_revision_offer_kind AS
SELECT id, offer_kind, now() AS archived_at FROM listing_revisions WHERE offer_kind IS NOT NULL;

DROP FUNCTION IF EXISTS listing_category_for_legacy(text);
DROP FUNCTION IF EXISTS listing_type_for_legacy(text);

DROP INDEX IF EXISTS listings_one_live_per_property_kind_idx;
DROP INDEX IF EXISTS listings_public_kind_idx;

ALTER TABLE listings DROP CONSTRAINT listings_price_period_check;
ALTER TABLE listings ADD CONSTRAINT listings_price_period_check CHECK (
    price_period = ANY (ARRAY['ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT'])
    AND (
        price_model IS NOT NULL
        OR (listing_type = 'SELL' AND price_period = 'ONE_TIME')
        OR (listing_type = 'RENT_LONG' AND price_period = 'MONTH')
        OR (listing_type = 'RENT_SHORT' AND price_period = 'NIGHT')
    )
);

ALTER TABLE listings DROP COLUMN offer_kind;
ALTER TABLE listing_revisions DROP COLUMN offer_kind;

CREATE UNIQUE INDEX listings_one_live_per_property_type_idx
    ON listings (property_id, listing_type)
    WHERE status = 'LIVE' AND property_id IS NOT NULL;
CREATE INDEX listings_public_type_idx
    ON listings (city_id, status, listing_type, published_at DESC);

DROP TABLE property_type_offer_kinds;
DROP TABLE city_offer_kinds;
DROP TABLE offer_kinds;
