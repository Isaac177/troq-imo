INSERT INTO listing_contact_reveals (id, city_id, listing_id, user_id, revealed_at)
VALUES
    ('seed-reveal-goma-1', 'GOMA', 'seed-offer-goma-house-sale', 'seed-user-goma-buyer', now() - interval '2 days'),
    ('seed-reveal-goma-2', 'GOMA', 'seed-offer-goma-house-sale', 'seed-user-goma-buyer-2', now() - interval '6 hours'),
    ('seed-reveal-goma-3', 'GOMA', 'seed-offer-goma-house-sale', 'seed-user-goma-email-fr', now() - interval '4 hours'),
    ('seed-reveal-kin-1', 'KIN', 'seed-offer-kin-apartment-rent', 'seed-user-kin-buyer', now() - interval '3 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_reports
    (id, city_id, listing_id, reporter_user_id, reason_code, note, status, resolved_by, resolved_at, created_at)
VALUES
    ('seed-oreport-goma-spam', 'GOMA', 'seed-offer-goma-house-sale', 'seed-user-goma-buyer-2', 'SPAM',
     'The same villa is posted three times with different prices.', 'OPEN', NULL, NULL, now() - interval '5 hours'),
    ('seed-oreport-goma-fraud', 'GOMA', 'seed-offer-goma-house-sale', 'seed-user-goma-buyer', 'FRAUD',
     'The seller asked for a deposit before any visit.', 'REVIEWED', 'seed-user-platform-admin', now() - interval '2 days', now() - interval '4 days'),
    ('seed-oreport-kin-category', 'KIN', 'seed-offer-kin-house-sale', 'seed-user-kin-buyer', 'WRONG_CATEGORY',
     'This is listed as a house but it is an apartment building.', 'OPEN', NULL, NULL, now() - interval '2 hours'),
    ('seed-oreport-kin-other', 'KIN', 'seed-offer-kin-apartment-rent', 'seed-user-kin-buyer-2', 'OTHER',
     'The photos look like the neighbouring building.', 'DISMISSED', 'seed-user-platform-admin', now() - interval '3 days', now() - interval '6 days')
ON CONFLICT (id) DO NOTHING;
