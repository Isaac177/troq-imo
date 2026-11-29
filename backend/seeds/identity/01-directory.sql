INSERT INTO identity_users (id, home_city_id, status)
VALUES
    ('seed-user-goma-owner', 'GOMA', 'ACTIVE'),
    ('seed-user-kin-owner', 'KIN', 'ACTIVE'),
    ('seed-user-goma-removed', 'GOMA', 'ACTIVE'),
    ('seed-user-kin-suspended', 'KIN', 'SUSPENDED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO owners (id, city_id, display_name, kind, status)
VALUES
    ('seed-owner-goma-lake', 'GOMA', 'Lake Kivu Guesthouse', 'BUSINESS', 'ACTIVE'),
    ('seed-owner-kin-river', 'KIN', 'River City Rooms', 'INDIVIDUAL', 'ACTIVE'),
    ('seed-owner-kin-paused', 'KIN', 'Kinshasa Courtyard', 'BUSINESS', 'SUSPENDED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO owner_members (id, owner_id, user_id, is_primary, status, removed_at)
VALUES
    ('seed-member-goma-owner', 'seed-owner-goma-lake', 'seed-user-goma-owner', true, 'ACTIVE', NULL),
    ('seed-member-kin-owner', 'seed-owner-kin-river', 'seed-user-kin-owner', true, 'ACTIVE', NULL),
    ('seed-member-goma-removed', 'seed-owner-goma-lake', 'seed-user-goma-removed', false, 'REMOVED', '2026-01-01 00:00:00+00'),
    ('seed-member-kin-suspended', 'seed-owner-kin-paused', 'seed-user-kin-owner', true, 'ACTIVE', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-goma-properties', 'seed-user-goma-owner', 'properties.read', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', NULL),
    ('seed-grant-kin-properties', 'seed-user-kin-owner', 'properties.read', 'OWNER', 'seed-owner-kin-river', 'seed-owner-kin-river', NULL),
    ('seed-grant-removed', 'seed-user-goma-removed', 'properties.read', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', NULL),
    ('seed-grant-expired', 'seed-user-goma-owner', 'properties.write', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', '2026-01-01 00:00:00+00')
ON CONFLICT (id) DO NOTHING;
