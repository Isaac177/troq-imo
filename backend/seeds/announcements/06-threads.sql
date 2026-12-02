INSERT INTO listing_threads (id, city_id, listing_id, owner_id, buyer_user_id, created_at, last_message_at)
VALUES
    ('seed-othread-goma-house', 'GOMA', 'seed-offer-goma-house-sale', 'seed-owner-goma-lake', 'seed-user-goma-buyer',
     now() - interval '2 days', now() - interval '90 minutes'),
    ('seed-othread-goma-house-2', 'GOMA', 'seed-offer-goma-house-sale', 'seed-owner-goma-lake', 'seed-user-goma-buyer-2',
     now() - interval '1 day', now() - interval '6 hours'),
    ('seed-othread-kin-apartment', 'KIN', 'seed-offer-kin-apartment-rent', 'seed-owner-kin-river', 'seed-user-kin-buyer',
     now() - interval '3 days', now() - interval '4 hours')
ON CONFLICT (listing_id, buyer_user_id) DO NOTHING;

INSERT INTO listing_messages (id, thread_id, sender_role, sender_user_id, body, created_at, read_at)
VALUES
    ('seed-omsg-goma-1', 'seed-othread-goma-house', 'BUYER', 'seed-user-goma-buyer',
     'Hello, is the villa still available for a visit this weekend?', now() - interval '2 days', now() - interval '46 hours'),
    ('seed-omsg-goma-2', 'seed-othread-goma-house', 'OWNER', 'seed-user-goma-owner',
     'Yes, Saturday morning works. The gate is on the lake road.', now() - interval '45 hours', now() - interval '40 hours'),
    ('seed-omsg-goma-3', 'seed-othread-goma-house', 'BUYER', 'seed-user-goma-buyer',
     'Great, what time should I come?', now() - interval '90 minutes', NULL),
    ('seed-omsg-goma-4', 'seed-othread-goma-house-2', 'BUYER', 'seed-user-goma-buyer-2',
     'Is the price negotiable for a cash purchase?', now() - interval '6 hours', NULL),
    ('seed-omsg-kin-1', 'seed-othread-kin-apartment', 'BUYER', 'seed-user-kin-buyer',
     'Does the monthly rent include the generator and the parking?', now() - interval '3 days', now() - interval '70 hours'),
    ('seed-omsg-kin-2', 'seed-othread-kin-apartment', 'OWNER', 'seed-user-kin-owner',
     'The parking is included. The generator is shared and billed quarterly.', now() - interval '68 hours', now() - interval '60 hours'),
    ('seed-omsg-kin-3', 'seed-othread-kin-apartment', 'BUYER', 'seed-user-kin-buyer',
     'Understood, can I visit on Friday afternoon?', now() - interval '4 hours', NULL)
ON CONFLICT (id) DO NOTHING;
