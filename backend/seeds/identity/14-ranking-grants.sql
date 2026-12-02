INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-admin-promotions-write', 'seed-user-platform-admin', 'promotions.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-promotions-write', 'seed-user-platform-kin', 'promotions.write', 'PLATFORM', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
