INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-admin-trust-manage', 'seed-user-platform-admin', 'trust.manage', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-trust-manage', 'seed-user-platform-kin', 'trust.manage', 'PLATFORM', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
