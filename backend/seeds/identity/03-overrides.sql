INSERT INTO identity_member_overrides (id, user_id, permission, scope_type, scope_id, owner_id, effect, created_by)
VALUES
    ('seed-override-goma-allow', 'seed-user-goma-owner', 'analytics.read', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', 'ALLOW', 'seed-user-goma-owner'),
    ('seed-override-goma-deny', 'seed-user-goma-owner', 'properties.write', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', 'DENY', 'seed-user-goma-owner')
ON CONFLICT (id) DO NOTHING;
