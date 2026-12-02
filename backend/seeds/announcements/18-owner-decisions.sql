INSERT INTO listings
    (id, city_id, owner_id, property_id, offer_kind, status, title_en, title_fr,
     description_en, description_fr, price_cdf, price_on_request, price_period, area_sqm, plot_area_sqm,
     bedrooms, bathrooms, rooms, document_type, expires_at, published_at, version, created_at, updated_at)
VALUES
    ('seed-offer-goma-villa-mabanga-rent-draft', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-villa-mabanga', 'rent_long', 'DRAFT',
     'Villa with pool, long term rental', 'Villa avec piscine, location longue durée',
     'The same villa offered for a long lease while it is for sale.', 'La même villa proposée en bail long pendant sa mise en vente.',
     0, false, 'MONTH', 380, 900, 5, 5, 11, 'TITLE_DEED', NULL, NULL, 1, now() - interval '1 day', now() - interval '1 day'),
    ('seed-offer-goma-studio-birere-sale-draft', 'GOMA', 'seed-owner-goma-nocredit', 'seed-prop-goma-studio-birere', 'sale', 'DRAFT',
     'Studio for sale in Birere', 'Studio à vendre à Birere',
     'Studio offered for sale while the long term rental is live.', 'Studio proposé à la vente pendant que la location longue durée est en ligne.',
     0, false, 'ONE_TIME', 32, NULL, 1, 1, 2, 'LEASE', NULL, NULL, 1, now() - interval '1 day', now() - interval '1 day'),
    ('seed-offer-goma-studio-rent-draft', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-studio', 'rent_long', 'DRAFT',
     'Studio rental to prepare', 'Location du studio à préparer',
     'A second kind of draft on a property that already has a sale draft.', 'Un deuxième type de brouillon sur une propriété qui a déjà un brouillon de vente.',
     0, false, 'MONTH', 40, NULL, 1, 1, NULL, 'LEASE', NULL, NULL, 1, now() - interval '1 day', now() - interval '1 day'),
    ('seed-offer-goma-apartment-price-request', 'GOMA', 'seed-owner-goma-lake', 'seed-prop-goma-apartment', 'sale', 'LIVE',
     'Apartment near the lake road, price on request', 'Appartement près de la route du lac, prix sur demande',
     'Two bedroom apartment with a balcony. The owner shares the price with serious buyers only.', 'Appartement de deux chambres avec balcon. Le propriétaire communique le prix aux acheteurs sérieux.',
     NULL, true, 'ONE_TIME', 85, NULL, 2, 1, 3, 'LEASE', now() + interval '21 days', now() - interval '9 days', 1, now() - interval '10 days', now() - interval '9 days'),
    ('seed-offer-kin-house-kalamu-price-request', 'KIN', 'seed-owner-kin-river', 'seed-prop-kin-house-kalamu', 'rent_long', 'LIVE',
     'Family house in Kalamu, rent on request', 'Maison familiale à Kalamu, loyer sur demande',
     'Four bedroom house with a yard. The rent is discussed after a visit.', 'Maison de quatre chambres avec cour. Le loyer est discuté après une visite.',
     NULL, true, 'MONTH', 160, 320, 4, 2, 6, 'LEASE', now() + interval '17 days', now() - interval '13 days', 1, now() - interval '14 days', now() - interval '13 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_revisions
    (id, city_id, owner_id, listing_id, status, title_en, title_fr, description_en, description_fr,
     price_cdf, price_on_request, price_period, area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms,
     document_type, proposed_by_user_id, decided_by_user_id, decision_reason_code, decision_guidance,
     decided_at, submitted_at, version, created_at, updated_at)
VALUES
    ('seed-orev-himbi-pending', 'GOMA', 'seed-owner-goma-lake', 'seed-offer-goma-house-himbi', 'PENDING',
     'Family house in Himbi with a garden and a new kitchen', 'Maison familiale à Himbi avec jardin et nouvelle cuisine',
     'Four bedroom house in a calm street of Himbi, walled garden, borehole, covered parking for two cars and a renovated kitchen.',
     'Maison de quatre chambres dans une rue calme de Himbi, jardin clôturé, forage, parking couvert pour deux voitures et cuisine rénovée.',
     20500000000, false, 'ONE_TIME', 210, 450, 4, 3, 7, 'TITLE_DEED',
     'seed-user-goma-owner', NULL, NULL, NULL, NULL, now() - interval '3 hours', 2, now() - interval '3 hours', now() - interval '3 hours'),
    ('seed-orev-mabanga-rejected', 'GOMA', 'seed-owner-goma-lake', 'seed-offer-goma-villa-mabanga', 'REJECTED',
     'Villa with a pool and a view of Nyiragongo', 'Villa avec piscine et vue sur le Nyiragongo',
     'The new photos show the pool at night, which hides the condition of the terrace.', 'Les nouvelles photos montrent la piscine de nuit, ce qui cache l’état de la terrasse.',
     67200000000, false, 'ONE_TIME', 380, 900, 5, 5, 11, 'TITLE_DEED',
     'seed-user-goma-owner', 'seed-user-platform-admin', 'MEDIA_UNSUITABLE', 'Add daylight photos of the terrace and the pool before resubmitting.',
     now() - interval '1 day', now() - interval '2 days', 2, now() - interval '2 days', now() - interval '1 day'),
    ('seed-orev-birere-approved', 'GOMA', 'seed-owner-goma-nocredit', 'seed-offer-goma-studio-birere', 'APPROVED',
     'Furnished studio for a single person', 'Studio meublé pour une personne',
     'Furnished studio with a kitchenette, private bathroom and fibre internet. The owner added the new water heater.',
     'Studio meublé avec kitchenette, salle de bain privée et fibre internet. Le propriétaire a ajouté le nouveau chauffe-eau.',
     5600000000, false, 'MONTH', 32, NULL, 1, 1, 2, 'LEASE',
     'seed-user-goma-owner', 'seed-user-platform-admin', NULL, NULL, now() - interval '5 days', now() - interval '6 days', 2, now() - interval '6 days', now() - interval '5 days'),
    ('seed-orev-birere-superseded', 'GOMA', 'seed-owner-goma-nocredit', 'seed-offer-goma-studio-birere', 'SUPERSEDED',
     'Furnished studio', 'Studio meublé',
     'Furnished studio with a kitchenette.', 'Studio meublé avec kitchenette.',
     5400000000, false, 'MONTH', 32, NULL, 1, 1, 2, 'LEASE',
     'seed-user-goma-owner', NULL, NULL, NULL, NULL, now() - interval '20 days', 1, now() - interval '21 days', now() - interval '21 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_revision_media
    (id, revision_id, live_media_id, position, is_cover, alt_en, alt_fr, storage_key, file_name, mime_type, size_bytes, status, source_property_media_id)
SELECT 'seed-orevm-himbi-' || m.position, 'seed-orev-himbi-pending', m.id, m.position, m.is_cover,
       m.alt_en, m.alt_fr, m.storage_key, m.file_name, m.mime_type, m.size_bytes, m.status, m.source_property_media_id
FROM listing_media m
WHERE m.listing_id = 'seed-offer-goma-house-himbi'
ON CONFLICT (id) DO NOTHING;

UPDATE listings SET status = 'PAUSED', paused_at = now(), version = version + 1, updated_at = now()
WHERE id = 'seed-offer-kin-apartment-sale' AND status = 'LIVE';
