INSERT INTO listing_contact_reveals (id, city_id, listing_id, user_id, revealed_at)
VALUES
    ('seed-reveal-goma-house-himbi-1', 'GOMA', 'seed-offer-goma-house-himbi', 'seed-user-goma-buyer-3', now() - interval '7 hours'),
    ('seed-reveal-goma-house-himbi-2', 'GOMA', 'seed-offer-goma-house-himbi', 'seed-user-goma-buyer-4', now() - interval '13 hours'),
    ('seed-reveal-goma-house-himbi-3', 'GOMA', 'seed-offer-goma-house-himbi', 'seed-user-goma-buyer-5', now() - interval '19 hours'),
    ('seed-reveal-goma-apartment-katindo-1', 'GOMA', 'seed-offer-goma-apartment-katindo', 'seed-user-goma-buyer-5', now() - interval '7 hours'),
    ('seed-reveal-goma-apartment-katindo-2', 'GOMA', 'seed-offer-goma-apartment-katindo', 'seed-user-goma-buyer-6', now() - interval '13 hours'),
    ('seed-reveal-goma-villa-mabanga-1', 'GOMA', 'seed-offer-goma-villa-mabanga', 'seed-user-goma-buyer', now() - interval '7 hours'),
    ('seed-reveal-goma-plot-ndosho-1', 'GOMA', 'seed-offer-goma-plot-ndosho', 'seed-user-goma-buyer-2', now() - interval '7 hours'),
    ('seed-reveal-goma-plot-ndosho-2', 'GOMA', 'seed-offer-goma-plot-ndosho', 'seed-user-goma-buyer-4', now() - interval '13 hours'),
    ('seed-reveal-goma-studio-birere-1', 'GOMA', 'seed-offer-goma-studio-birere', 'seed-user-goma-buyer-3', now() - interval '7 hours'),
    ('seed-reveal-kin-apartment-gombe-1', 'KIN', 'seed-offer-kin-apartment-gombe', 'seed-user-kin-buyer-3', now() - interval '7 hours'),
    ('seed-reveal-kin-apartment-gombe-2', 'KIN', 'seed-offer-kin-apartment-gombe', 'seed-user-kin-buyer-4', now() - interval '13 hours'),
    ('seed-reveal-kin-house-limete-1', 'KIN', 'seed-offer-kin-house-limete', 'seed-user-kin-buyer-4', now() - interval '7 hours'),
    ('seed-reveal-kin-house-limete-2', 'KIN', 'seed-offer-kin-house-limete', 'seed-user-kin-buyer-5', now() - interval '13 hours'),
    ('seed-reveal-kin-house-limete-3', 'KIN', 'seed-offer-kin-house-limete', 'seed-user-kin-buyer-6', now() - interval '19 hours'),
    ('seed-reveal-kin-plot-mont-ngafula-1', 'KIN', 'seed-offer-kin-plot-mont-ngafula', 'seed-user-kin-buyer-3', now() - interval '7 hours'),
    ('seed-reveal-kin-villa-binza-1', 'KIN', 'seed-offer-kin-villa-binza', 'seed-user-kin-buyer-6', now() - interval '7 hours'),
    ('seed-reveal-kin-villa-binza-2', 'KIN', 'seed-offer-kin-villa-binza', 'seed-user-kin-buyer', now() - interval '13 hours'),
    ('seed-reveal-kin-room-lemba-1', 'KIN', 'seed-offer-kin-room-lemba', 'seed-user-kin-buyer-6', now() - interval '7 hours'),
    ('seed-reveal-kin-room-lemba-2', 'KIN', 'seed-offer-kin-room-lemba', 'seed-user-kin-buyer-5', now() - interval '13 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_reports
    (id, city_id, listing_id, reporter_user_id, reason_code, note, status, resolved_by, resolved_at, created_at)
VALUES
    ('seed-oreport-goma-plot-ndosho-sold', 'GOMA', 'seed-offer-goma-plot-ndosho', 'seed-user-goma-buyer-4', 'SOLD',
     'The owner told me the plot was sold last week.', 'OPEN', NULL, NULL, now() - interval '5 hours'),
    ('seed-oreport-goma-apartment-katindo-wrong_category', 'GOMA', 'seed-offer-goma-apartment-katindo', 'seed-user-goma-buyer-6', 'WRONG_CATEGORY',
     'It is a flat in a block, not an independent apartment.', 'OPEN', NULL, NULL, now() - interval '15 hours'),
    ('seed-oreport-goma-villa-mabanga-fraud', 'GOMA', 'seed-offer-goma-villa-mabanga', 'seed-user-goma-buyer-5', 'FRAUD',
     'Asked for an advance before the visit.', 'REVIEWED', 'seed-user-platform-admin', now() - interval '2560 minutes', now() - interval '4000 minutes'),
    ('seed-oreport-kin-house-limete-offensive', 'KIN', 'seed-offer-kin-house-limete', 'seed-user-kin-buyer-5', 'OFFENSIVE',
     'The description contains insulting words about tenants.', 'OPEN', NULL, NULL, now() - interval '200 minutes'),
    ('seed-oreport-kin-room-lemba-spam', 'KIN', 'seed-offer-kin-room-lemba', 'seed-user-kin-buyer-6', 'SPAM',
     'The same room is posted in three neighbourhoods.', 'REVIEWED', 'seed-user-platform-admin', now() - interval '76 hours', now() - interval '100 hours'),
    ('seed-oreport-kin-villa-binza-other', 'KIN', 'seed-offer-kin-villa-binza', 'seed-user-kin-buyer-3', 'OTHER',
     'The photos seem taken from a magazine.', 'DISMISSED', 'seed-user-platform-admin', now() - interval '6560 minutes', now() - interval '8000 minutes')
ON CONFLICT (id) DO NOTHING;
