INSERT INTO listing_media (id, listing_id, position, is_cover, alt_en, alt_fr, storage_key, file_name, mime_type, size_bytes, status, source_property_media_id, created_at)
SELECT 'seed-omedia-goma-apartment-himbi-2-shared', 'seed-offer-goma-apartment-himbi-2',
       COALESCE((SELECT MAX(position) FROM listing_media WHERE listing_id = 'seed-offer-goma-apartment-himbi-2'), 0) + 1, FALSE,
       'Bathroom', 'Salle de bain', 'goma/stays/properties/seed-pmedia-goma-apartment-himbi-2-3.jpg', 'bathroom-clean.jpg', 'image/jpeg', 137481, 'READY',
       'seed-pmedia-goma-apartment-himbi-2-3', now() - interval '2 days'
WHERE EXISTS (SELECT 1 FROM listings WHERE id = 'seed-offer-goma-apartment-himbi-2')
ON CONFLICT (id) DO NOTHING;
