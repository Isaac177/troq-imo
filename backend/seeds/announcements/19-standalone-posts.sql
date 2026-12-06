INSERT INTO listings
    ("id", "city_id", "owner_id", "property_id", "status", "price_cdf", "price_period", "expires_at", "published_at", "paused_at", "removed_at", "reminder_sent_at", "moderation_reason_code", "moderation_guidance", "version", "created_at", "updated_at", "category_id", "listing_type", "price_model", "price_max_cdf", "price_unit", "attributes", "source_locale", "region_id", "location", "location_precision", "contact_mode", "moderation_flags")
VALUES
    ('seed-offer-goma-apartment-override-draft', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-apartment', 'DRAFT', '0', 'MONTH', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-91620 seconds', now() + interval '-91620 seconds', 'cat-real-estate-apartments', 'RENT_LONG', 'FIXED', NULL, NULL, '{"rooms": 3, "area_m2": 90.00, "bedrooms": 2, "bathrooms": 1, "address_note": "Himbi, Goma", "document_type": "LEASE"}'::jsonb, 'fr', 'region-goma-himbi', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-standalone-draft-house', 'GOMA', 'seed-owner-goma-lake', NULL, 'DRAFT', '0', 'ONE_TIME', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-16020 seconds', now() + interval '-16020 seconds', 'cat-real-estate-houses', 'SELL', 'FIXED', NULL, NULL, '{}'::jsonb, 'en', 'region-goma-ndosho', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-standalone-house-rent', 'GOMA', 'seed-owner-goma-lake', NULL, 'LIVE', '75000000', 'MONTH', now() + interval '1549980 seconds', now() + interval '-1042020 seconds', NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-1128420 seconds', now() + interval '-1042020 seconds', 'cat-real-estate-houses', 'RENT_LONG', 'FIXED', NULL, NULL, '{"rooms": 6, "area_m2": 150.00, "bedrooms": 3, "amenities": ["WIFI", "HOT_WATER", "PARKING", "GARDEN"], "bathrooms": 2, "house_rules": "Pas de fêtes. Silence après 22 h.", "pets_policy": "ON_REQUEST", "address_note": "Rue des Manguiers", "document_type": "LEASE", "smoking_policy": "NOT_ALLOWED"}'::jsonb, 'fr', 'region-goma-himbi', ST_GeogFromText('SRID=4326;POINT(29.2289 -1.6684)'), 'APPROXIMATE', 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-standalone-plot-sale', 'GOMA', 'seed-owner-goma-lake', NULL, 'LIVE', '4200000000', 'ONE_TIME', now() + interval '2068380 seconds', now() + interval '-523620 seconds', NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-610020 seconds', now() + interval '-523620 seconds', 'cat-real-estate-land', 'SELL', 'FIXED', NULL, NULL, '{"address_note": "Avenue de la Paix", "plot_area_m2": 600.00, "document_type": "TITLE_DEED"}'::jsonb, 'fr', 'region-goma-mabanga', ST_GeogFromText('SRID=4326;POINT(29.2218 -1.6752)'), 'APPROXIMATE', 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-standalone-room-pending', 'GOMA', 'seed-owner-goma-lake', NULL, 'PENDING', '30000000', 'MONTH', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-178020 seconds', now() + interval '-91620 seconds', 'cat-real-estate-rooms-studios', 'RENT_LONG', 'FIXED', NULL, NULL, '{"rooms": 1, "area_m2": 20.00, "amenities": ["WIFI", "HOT_WATER"], "bathrooms": 1, "pets_policy": "NOT_ALLOWED", "document_type": "LEASE", "smoking_policy": "NOT_ALLOWED"}'::jsonb, 'en', 'region-goma-katindo', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-kin-standalone-apartment-sale', 'KIN', 'seed-owner-kin-river', NULL, 'LIVE', NULL, 'ONE_TIME', now() + interval '1290780 seconds', now() + interval '-1301220 seconds', NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-1387620 seconds', now() + interval '-1301220 seconds', 'cat-real-estate-apartments', 'SELL', 'ON_REQUEST', NULL, NULL, '{"rooms": 4, "area_m2": 95.00, "bedrooms": 2, "amenities": ["SECURITY", "PARKING", "AIR_CONDITIONING"], "bathrooms": 2, "address_note": "Boulevard du 30 Juin", "document_type": "CERTIFICATE_OF_OWNERSHIP"}'::jsonb, 'fr', 'region-kin-gombe', ST_GeogFromText('SRID=4326;POINT(15.3 -4.31)'), 'APPROXIMATE', 'REVEAL_SIGNED_IN', '[]'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO listing_translations (listing_id, locale, title, description, origin)
VALUES
    ('seed-offer-goma-apartment-override-draft', 'en', 'Apartment for rent near the lake road', 'Same apartment offered for rent. This post states its own area, the other facts come from the property.', 'SELLER'),
    ('seed-offer-goma-apartment-override-draft', 'fr', 'Appartement à louer près de la route du lac', 'Le même appartement proposé en location. Cette annonce indique sa propre surface, les autres informations viennent de la propriété.', 'SELLER'),
    ('seed-offer-goma-standalone-draft-house', 'en', 'House to sell in Ndosho', '', 'SELLER'),
    ('seed-offer-goma-standalone-house-rent', 'en', 'Family house in Himbi with a garden', 'Three bedroom house with a garden, parking and hot water. Quiet street.', 'SELLER'),
    ('seed-offer-goma-standalone-house-rent', 'fr', 'Maison familiale à Himbi avec jardin', 'Maison de trois chambres avec jardin, parking et eau chaude. Rue calme.', 'SELLER'),
    ('seed-offer-goma-standalone-plot-sale', 'en', 'Plot with a view in Mabanga', 'Flat 600 square metre plot, close to the paved road, ready to build.', 'SELLER'),
    ('seed-offer-goma-standalone-plot-sale', 'fr', 'Terrain avec vue à Mabanga', 'Terrain plat de 600 mètres carrés, près de la route goudronnée, prêt à construire.', 'SELLER'),
    ('seed-offer-goma-standalone-room-pending', 'en', 'Furnished room in Katindo', 'Furnished room with a private entrance and shared kitchen.', 'SELLER'),
    ('seed-offer-goma-standalone-room-pending', 'fr', 'Chambre meublée à Katindo', 'Chambre meublée avec entrée privée et cuisine commune.', 'SELLER'),
    ('seed-offer-kin-standalone-apartment-sale', 'en', 'Apartment in Gombe, price on request', 'Two bedroom apartment on the fourth floor with security and parking.', 'SELLER'),
    ('seed-offer-kin-standalone-apartment-sale', 'fr', 'Appartement à la Gombe, prix sur demande', 'Appartement de deux chambres au quatrième étage avec sécurité et parking.', 'SELLER')
ON CONFLICT DO NOTHING;

INSERT INTO listing_media
    (id, listing_id, position, is_cover, alt_en, alt_fr, storage_key, file_name, mime_type, size_bytes, status, created_at)
VALUES
    ('seed-omedia-goma-standalone-plot-1', 'seed-offer-goma-standalone-plot-sale', 1, TRUE,
     'Green hills behind the plot', 'Collines vertes derrière le terrain',
     'goma/offers/seed-omedia-goma-plot-expired-1.jpg', 'land-green-hills.jpg', 'image/jpeg', 165969, 'READY', now() - interval '7 days'),
    ('seed-omedia-goma-standalone-house-1', 'seed-offer-goma-standalone-house-rent', 1, TRUE,
     'Front of the house and its garden', 'Façade de la maison et son jardin',
     'goma/offers/seed-omedia-goma-house-1.jpg', 'house-family-street.jpg', 'image/jpeg', 251223, 'READY', now() - interval '13 days'),
    ('seed-omedia-goma-standalone-house-2', 'seed-offer-goma-standalone-house-rent', 2, FALSE,
     'Living room', 'Salon',
     'goma/offers/seed-omedia-goma-house-2.jpg', 'interior-dining.jpg', 'image/jpeg', 176456, 'READY', now() - interval '13 days'),
    ('seed-omedia-kin-standalone-apartment-1', 'seed-offer-kin-standalone-apartment-sale', 1, TRUE,
     'Open plan living room', 'Salon ouvert',
     'kin/offers/seed-omedia-kin-apartment-rent-2.jpg', 'interior-open-plan.jpg', 'image/jpeg', 151452, 'READY', now() - interval '16 days'),
    ('seed-omedia-goma-standalone-room-1', 'seed-offer-goma-standalone-room-pending', 1, TRUE,
     'Furnished room', 'Chambre meublée',
     'kin/offers/seed-omedia-kin-apartment-rent-1.jpg', 'interior-dining.jpg', 'image/jpeg', 176456, 'READY', now() - interval '2 days')
ON CONFLICT DO NOTHING;
