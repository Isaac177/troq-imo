INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-admin-categories-read', 'seed-user-platform-admin', 'categories.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-categories-write', 'seed-user-platform-admin', 'categories.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-attributes-write', 'seed-user-platform-admin', 'attributes.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-options-write', 'seed-user-platform-admin', 'options.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-categories-read', 'seed-user-platform-kin', 'categories.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-categories-write', 'seed-user-platform-kin', 'categories.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-attributes-write', 'seed-user-platform-kin', 'attributes.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-options-write', 'seed-user-platform-kin', 'options.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-support-categories-read', 'seed-user-platform-support', 'categories.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-support-vehicles-moderation', 'seed-user-platform-support', 'moderation.category', 'CATEGORY', 'cat-vehicles', NULL, NULL)
ON CONFLICT (id) DO NOTHING;
