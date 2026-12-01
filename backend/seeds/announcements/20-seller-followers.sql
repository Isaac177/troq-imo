INSERT INTO owner_followers (user_id, owner_id, created_at)
SELECT 'seed-user-goma-buyer', 'seed-owner-goma-lake', now() - interval '12 days'
WHERE EXISTS (SELECT 1 FROM owners WHERE id = 'seed-owner-goma-lake')
ON CONFLICT DO NOTHING;

INSERT INTO owner_followers (user_id, owner_id, created_at)
SELECT 'seed-user-goma-buyer-2', 'seed-owner-goma-lake', now() - interval '5 days'
WHERE EXISTS (SELECT 1 FROM owners WHERE id = 'seed-owner-goma-lake')
ON CONFLICT DO NOTHING;

INSERT INTO owner_followers (user_id, owner_id, created_at)
SELECT 'seed-user-kin-buyer', 'seed-owner-kin-river', now() - interval '9 days'
WHERE EXISTS (SELECT 1 FROM owners WHERE id = 'seed-owner-kin-river')
ON CONFLICT DO NOTHING;
