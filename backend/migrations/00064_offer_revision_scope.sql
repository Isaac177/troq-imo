ALTER TABLE offer_revisions
    ADD COLUMN offer_kind varchar(24)
        REFERENCES offer_kinds (code);

UPDATE offer_revisions r
SET offer_kind = o.offer_kind,
    property_type = o.property_type,
    neighborhood = o.neighborhood,
    address_line = o.address_line,
    latitude = o.latitude,
    longitude = o.longitude,
    amenities = o.amenities,
    house_rules_en = o.house_rules_en,
    house_rules_fr = o.house_rules_fr,
    pets_policy = o.pets_policy,
    smoking_policy = o.smoking_policy
FROM offers o
WHERE o.id = r.offer_id;

ALTER TABLE offer_revisions
    ALTER COLUMN offer_kind SET NOT NULL;
