ALTER TABLE property_drafts DROP CONSTRAINT property_drafts_city_id_owner_id_user_id_key;

CREATE INDEX property_drafts_user_idx ON property_drafts (city_id, user_id, updated_at DESC);
