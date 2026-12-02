INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-admin-locations-write', 'seed-user-platform-admin', 'locations.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-locations-write', 'seed-user-platform-kin', 'locations.write', 'PLATFORM', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
