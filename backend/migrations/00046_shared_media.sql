ALTER TABLE offer_media ADD COLUMN source_property_media_id text;

CREATE INDEX offer_media_storage_key_idx ON offer_media (storage_key) WHERE storage_key IS NOT NULL;
CREATE INDEX stay_property_media_storage_key_idx ON stay_property_media ("storageKey") WHERE "storageKey" IS NOT NULL;
