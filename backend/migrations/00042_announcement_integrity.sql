CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX offers_public_area_idx ON offers (city_id, status, area_sqm);
CREATE INDEX offers_public_plot_area_idx ON offers (city_id, status, plot_area_sqm);
CREATE INDEX offers_public_document_type_idx ON offers (city_id, status, document_type);

CREATE INDEX offers_title_en_trgm_idx ON offers USING gin (title_en gin_trgm_ops);
CREATE INDEX offers_title_fr_trgm_idx ON offers USING gin (title_fr gin_trgm_ops);
CREATE INDEX offers_description_en_trgm_idx ON offers USING gin (description_en gin_trgm_ops);
CREATE INDEX offers_description_fr_trgm_idx ON offers USING gin (description_fr gin_trgm_ops);

CREATE UNIQUE INDEX offers_id_owner_city_uidx ON offers (id, owner_id, city_id);
CREATE UNIQUE INDEX offers_id_city_uidx ON offers (id, city_id);

ALTER TABLE offer_threads
    ADD CONSTRAINT offer_threads_offer_owner_city_fkey
    FOREIGN KEY (offer_id, owner_id, city_id) REFERENCES offers (id, owner_id, city_id);

ALTER TABLE offer_reports
    ADD CONSTRAINT offer_reports_offer_city_fkey
    FOREIGN KEY (offer_id, city_id) REFERENCES offers (id, city_id);

ALTER TABLE offers
    ADD CONSTRAINT offers_live_requires_expiry_check CHECK (status <> 'LIVE' OR expires_at IS NOT NULL);
