CREATE TABLE category_amenities (
    category_id text NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    amenity_code varchar(48) NOT NULL REFERENCES property_amenities (code) ON UPDATE CASCADE ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (category_id, amenity_code)
);

CREATE INDEX category_amenities_code_idx ON category_amenities (amenity_code);

CREATE TRIGGER category_amenities_revision AFTER INSERT OR UPDATE OR DELETE ON category_amenities FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
