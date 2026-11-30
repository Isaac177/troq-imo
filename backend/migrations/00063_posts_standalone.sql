ALTER TABLE offers ALTER COLUMN property_id DROP NOT NULL;

ALTER TABLE offers
    ADD COLUMN property_type varchar(32) REFERENCES property_types (code),
    ADD COLUMN neighborhood varchar(120) NOT NULL DEFAULT '',
    ADD COLUMN address_line varchar(255) NOT NULL DEFAULT '',
    ADD COLUMN latitude numeric(9,6) CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    ADD COLUMN longitude numeric(9,6) CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
    ADD COLUMN amenities jsonb NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN house_rules_en text NOT NULL DEFAULT '',
    ADD COLUMN house_rules_fr text NOT NULL DEFAULT '',
    ADD COLUMN pets_policy varchar(16) CHECK (pets_policy IS NULL OR pets_policy IN ('NOT_ALLOWED', 'ALLOWED', 'ON_REQUEST')),
    ADD COLUMN smoking_policy varchar(16) CHECK (smoking_policy IS NULL OR smoking_policy IN ('NOT_ALLOWED', 'ALLOWED')),
    ADD CONSTRAINT offers_coordinates_pair_check CHECK ((latitude IS NULL) = (longitude IS NULL)),
    ADD CONSTRAINT offers_amenities_array_check CHECK (jsonb_typeof(amenities) = 'array');

ALTER TABLE offer_revisions
    ADD COLUMN property_type varchar(32) REFERENCES property_types (code),
    ADD COLUMN neighborhood varchar(120) NOT NULL DEFAULT '',
    ADD COLUMN address_line varchar(255) NOT NULL DEFAULT '',
    ADD COLUMN latitude numeric(9,6) CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    ADD COLUMN longitude numeric(9,6) CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
    ADD COLUMN amenities jsonb NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN house_rules_en text NOT NULL DEFAULT '',
    ADD COLUMN house_rules_fr text NOT NULL DEFAULT '',
    ADD COLUMN pets_policy varchar(16) CHECK (pets_policy IS NULL OR pets_policy IN ('NOT_ALLOWED', 'ALLOWED', 'ON_REQUEST')),
    ADD COLUMN smoking_policy varchar(16) CHECK (smoking_policy IS NULL OR smoking_policy IN ('NOT_ALLOWED', 'ALLOWED')),
    ADD CONSTRAINT offer_revisions_coordinates_pair_check CHECK ((latitude IS NULL) = (longitude IS NULL)),
    ADD CONSTRAINT offer_revisions_amenities_array_check CHECK (jsonb_typeof(amenities) = 'array');

DROP INDEX offers_one_live_per_property_kind_idx;

CREATE UNIQUE INDEX offers_one_live_per_property_kind_idx
    ON offers (property_id, offer_kind) WHERE status = 'LIVE' AND property_id IS NOT NULL;

CREATE INDEX offers_standalone_type_idx ON offers (city_id, status, property_type) WHERE property_id IS NULL;
