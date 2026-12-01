CREATE INDEX IF NOT EXISTS offers_live_amenities_idx ON offers USING gin (amenities) WHERE status = 'LIVE';
CREATE INDEX IF NOT EXISTS offers_live_published_idx ON offers (city_id, published_at DESC) WHERE status = 'LIVE';
CREATE INDEX IF NOT EXISTS offers_live_neighborhood_idx ON offers (city_id, neighborhood) WHERE status = 'LIVE';
CREATE INDEX IF NOT EXISTS stay_properties_amenities_idx ON stay_properties USING gin (amenities);
