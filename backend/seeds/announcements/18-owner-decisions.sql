INSERT INTO listings
    ("id", "city_id", "owner_id", "property_id", "status", "price_cdf", "price_period", "expires_at", "published_at", "paused_at", "removed_at", "reminder_sent_at", "moderation_reason_code", "moderation_guidance", "version", "created_at", "updated_at", "category_id", "listing_type", "price_model", "price_max_cdf", "price_unit", "attributes", "source_locale", "region_id", "location", "location_precision", "contact_mode", "moderation_flags")
VALUES
    ('seed-offer-goma-apartment-price-request', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-apartment', 'LIVE', NULL, 'ONE_TIME', now() + interval '1809110 seconds', now() + interval '-782890 seconds', NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-869290 seconds', now() + interval '-782890 seconds', 'cat-real-estate-apartments', 'SELL', 'ON_REQUEST', NULL, NULL, '{"rooms": 3, "area_m2": 85.00, "bedrooms": 2, "bathrooms": 1, "address_note": "Himbi, Goma", "document_type": "LEASE"}'::jsonb, 'fr', 'region-goma-himbi', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-studio-birere-sale-draft', 'GOMA', 'seed-owner-goma-nocredit', 'seed-prop-goma-studio-birere', 'DRAFT', '0', 'ONE_TIME', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-91690 seconds', now() + interval '-91690 seconds', 'cat-real-estate-rooms-studios', 'SELL', 'FIXED', NULL, NULL, '{"rooms": 2, "area_m2": 32.00, "bedrooms": 1, "bathrooms": 1, "address_note": "Birere, Goma", "document_type": "LEASE"}'::jsonb, 'fr', 'region-goma-birere', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-studio-rent-draft', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-studio', 'DRAFT', '0', 'MONTH', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-91690 seconds', now() + interval '-91690 seconds', 'cat-real-estate-rooms-studios', 'RENT_LONG', 'FIXED', NULL, NULL, '{"area_m2": 40.00, "bedrooms": 1, "bathrooms": 1, "address_note": "Himbi, Goma", "document_type": "LEASE"}'::jsonb, 'fr', NULL, NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-goma-villa-mabanga-rent-draft', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-villa-mabanga', 'DRAFT', '0', 'MONTH', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-91690 seconds', now() + interval '-91690 seconds', 'cat-real-estate-houses', 'RENT_LONG', 'FIXED', NULL, NULL, '{"rooms": 11, "area_m2": 380.00, "bedrooms": 5, "bathrooms": 5, "address_note": "Mabanga Nord, Goma", "plot_area_m2": 900.00, "document_type": "TITLE_DEED"}'::jsonb, 'fr', 'region-goma-mabanga', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb),
    ('seed-offer-kin-house-kalamu-price-request', 'KIN', 'seed-owner-kin-river', 'seed-prop-kin-house-kalamu', 'LIVE', NULL, 'MONTH', now() + interval '1463510 seconds', now() + interval '-1128490 seconds', NULL, NULL, NULL, NULL, NULL, '1', now() + interval '-1214890 seconds', now() + interval '-1128490 seconds', 'cat-real-estate-houses', 'RENT_LONG', 'ON_REQUEST', NULL, NULL, '{"rooms": 6, "area_m2": 160.00, "bedrooms": 4, "bathrooms": 2, "address_note": "Kalamu, Kinshasa", "plot_area_m2": 320.00, "document_type": "LEASE"}'::jsonb, 'fr', 'region-kin-kalamu', NULL, NULL, 'REVEAL_SIGNED_IN', '[]'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO listing_translations (listing_id, locale, title, description, origin)
VALUES
    ('seed-offer-goma-apartment-price-request', 'en', 'Apartment near the lake road, price on request', 'Two bedroom apartment with a balcony. The owner shares the price with serious buyers only.', 'SELLER'),
    ('seed-offer-goma-apartment-price-request', 'fr', 'Appartement près de la route du lac, prix sur demande', 'Appartement de deux chambres avec balcon. Le propriétaire communique le prix aux acheteurs sérieux.', 'SELLER'),
    ('seed-offer-goma-studio-birere-sale-draft', 'en', 'Studio for sale in Birere', 'Studio offered for sale while the long term rental is live.', 'SELLER'),
    ('seed-offer-goma-studio-birere-sale-draft', 'fr', 'Studio à vendre à Birere', 'Studio proposé à la vente pendant que la location longue durée est en ligne.', 'SELLER'),
    ('seed-offer-goma-studio-rent-draft', 'en', 'Studio rental to prepare', 'A second kind of draft on a property that already has a sale draft.', 'SELLER'),
    ('seed-offer-goma-studio-rent-draft', 'fr', 'Location du studio à préparer', 'Un deuxième type de brouillon sur une propriété qui a déjà un brouillon de vente.', 'SELLER'),
    ('seed-offer-goma-villa-mabanga-rent-draft', 'en', 'Villa with pool, long term rental', 'The same villa offered for a long lease while it is for sale.', 'SELLER'),
    ('seed-offer-goma-villa-mabanga-rent-draft', 'fr', 'Villa avec piscine, location longue durée', 'La même villa proposée en bail long pendant sa mise en vente.', 'SELLER'),
    ('seed-offer-kin-house-kalamu-price-request', 'en', 'Family house in Kalamu, rent on request', 'Four bedroom house with a yard. The rent is discussed after a visit.', 'SELLER'),
    ('seed-offer-kin-house-kalamu-price-request', 'fr', 'Maison familiale à Kalamu, loyer sur demande', 'Maison de quatre chambres avec cour. Le loyer est discuté après une visite.', 'SELLER')
ON CONFLICT DO NOTHING;

INSERT INTO listing_revisions
    ("id", "city_id", "owner_id", "listing_id", "status", "price_cdf", "price_period", "proposed_by_user_id", "decided_by_user_id", "decision_reason_code", "decision_guidance", "decided_at", "version", "created_at", "updated_at", "submitted_at", "category_id", "listing_type", "price_model", "price_max_cdf", "price_unit", "attributes", "source_locale", "region_id", "location", "location_precision")
VALUES
    ('seed-orev-birere-approved', 'GOMA', 'seed-owner-goma-nocredit', 'seed-offer-goma-studio-birere', 'APPROVED', '5600000000', 'MONTH', 'seed-user-goma-owner', 'seed-user-platform-admin', NULL, NULL, now() + interval '-437291 seconds', '2', now() + interval '-523691 seconds', now() + interval '-437291 seconds', now() + interval '-523691 seconds', 'cat-real-estate-rooms-studios', 'RENT_LONG', 'FIXED', NULL, NULL, '{"rooms": 2, "area_m2": 32.00, "bedrooms": 1, "bathrooms": 1, "address_note": "Birere, Goma", "document_type": "LEASE"}'::jsonb, 'en', 'region-goma-birere', NULL, NULL),
    ('seed-orev-birere-superseded', 'GOMA', 'seed-owner-goma-nocredit', 'seed-offer-goma-studio-birere', 'SUPERSEDED', '5400000000', 'MONTH', 'seed-user-goma-owner', NULL, NULL, NULL, NULL, '1', now() + interval '-1819691 seconds', now() + interval '-1819691 seconds', now() + interval '-1733291 seconds', 'cat-real-estate-rooms-studios', 'RENT_LONG', 'FIXED', NULL, NULL, '{"rooms": 2, "area_m2": 32.00, "bedrooms": 1, "bathrooms": 1, "address_note": "Birere, Goma", "document_type": "LEASE"}'::jsonb, 'en', 'region-goma-birere', NULL, NULL),
    ('seed-orev-himbi-pending', 'GOMA', 'seed-owner-goma-lake', 'seed-offer-goma-house-himbi', 'PENDING', '20500000000', 'ONE_TIME', 'seed-user-goma-owner', NULL, NULL, NULL, NULL, '2', now() + interval '-16091 seconds', now() + interval '-16091 seconds', now() + interval '-16091 seconds', 'cat-real-estate-houses', 'SELL', 'FIXED', NULL, NULL, '{"rooms": 7, "area_m2": 210.00, "bedrooms": 4, "bathrooms": 3, "address_note": "Himbi, Goma", "plot_area_m2": 450.00, "document_type": "TITLE_DEED"}'::jsonb, 'fr', 'region-goma-himbi', NULL, NULL),
    ('seed-orev-mabanga-rejected', 'GOMA', 'seed-owner-goma-lake', 'seed-offer-goma-villa-mabanga', 'REJECTED', '67200000000', 'ONE_TIME', 'seed-user-goma-owner', 'seed-user-platform-admin', 'MEDIA_UNSUITABLE', 'Add daylight photos of the terrace and the pool before resubmitting.', now() + interval '-91691 seconds', '2', now() + interval '-178091 seconds', now() + interval '-91691 seconds', now() + interval '-178091 seconds', 'cat-real-estate-houses', 'SELL', 'FIXED', NULL, NULL, '{"rooms": 11, "area_m2": 380.00, "bedrooms": 5, "bathrooms": 5, "address_note": "Mabanga Nord, Goma", "plot_area_m2": 900.00, "document_type": "TITLE_DEED"}'::jsonb, 'fr', 'region-goma-mabanga', NULL, NULL)
ON CONFLICT DO NOTHING;

INSERT INTO listing_revision_translations (revision_id, locale, title, description, origin)
VALUES
    ('seed-orev-birere-approved', 'en', 'Furnished studio for a single person', 'Furnished studio with a kitchenette, private bathroom and fibre internet. The owner added the new water heater.', 'SELLER'),
    ('seed-orev-birere-approved', 'fr', 'Studio meublé pour une personne', 'Studio meublé avec kitchenette, salle de bain privée et fibre internet. Le propriétaire a ajouté le nouveau chauffe-eau.', 'SELLER'),
    ('seed-orev-birere-superseded', 'en', 'Furnished studio', 'Furnished studio with a kitchenette.', 'SELLER'),
    ('seed-orev-birere-superseded', 'fr', 'Studio meublé', 'Studio meublé avec kitchenette.', 'SELLER'),
    ('seed-orev-himbi-pending', 'en', 'Family house in Himbi with a garden and a new kitchen', 'Four bedroom house in a calm street of Himbi, walled garden, borehole, covered parking for two cars and a renovated kitchen.', 'SELLER'),
    ('seed-orev-himbi-pending', 'fr', 'Maison familiale à Himbi avec jardin et nouvelle cuisine', 'Maison de quatre chambres dans une rue calme de Himbi, jardin clôturé, forage, parking couvert pour deux voitures et cuisine rénovée.', 'SELLER'),
    ('seed-orev-mabanga-rejected', 'en', 'Villa with a pool and a view of Nyiragongo', 'The new photos show the pool at night, which hides the condition of the terrace.', 'SELLER'),
    ('seed-orev-mabanga-rejected', 'fr', 'Villa avec piscine et vue sur le Nyiragongo', 'Les nouvelles photos montrent la piscine de nuit, ce qui cache l’état de la terrasse.', 'SELLER')
ON CONFLICT DO NOTHING;

INSERT INTO listing_revision_media
    (id, revision_id, live_media_id, position, is_cover, alt_en, alt_fr, storage_key, file_name, mime_type, size_bytes, status, source_property_media_id)
SELECT 'seed-orevm-himbi-' || m.position, 'seed-orev-himbi-pending', m.id, m.position, m.is_cover,
       m.alt_en, m.alt_fr, m.storage_key, m.file_name, m.mime_type, m.size_bytes, m.status, m.source_property_media_id
FROM listing_media m
WHERE m.listing_id = 'seed-offer-goma-house-himbi'
ON CONFLICT (id) DO NOTHING;

UPDATE listings SET status = 'PAUSED', paused_at = now(), version = version + 1, updated_at = now()
WHERE id = 'seed-offer-kin-apartment-sale' AND status = 'LIVE';
