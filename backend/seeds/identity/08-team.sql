INSERT INTO identity_users (id, home_city_id, status, role, email, phone, password_hash, first_name, last_name)
VALUES
    ('seed-user-goma-manager', 'GOMA', 'ACTIVE', 'owner', 'manager.lake@example.com', '+243 800 000 201', '$2y$10$.y3oDCulL5iVh6uD0XadVu.aGlLc7SIN9JuV9FSHVqmm2fB1qg13y', 'Aline', 'Kambale')
ON CONFLICT (id) DO NOTHING;

INSERT INTO owner_members (id, owner_id, user_id, is_primary, status, removed_at)
VALUES ('seed-member-goma-manager', 'seed-owner-goma-lake', 'seed-user-goma-manager', false, 'ACTIVE', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-manager-reservations', 'seed-user-goma-manager', 'reservations.read', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', NULL),
    ('seed-grant-manager-messages', 'seed-user-goma-manager', 'messages.write', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', NULL),
    ('seed-grant-manager-checkin', 'seed-user-goma-manager', 'operations.checkin', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_member_overrides (id, user_id, permission, scope_type, scope_id, owner_id, effect, created_by)
VALUES ('seed-override-manager-deny-messages', 'seed-user-goma-manager', 'messages.write', 'OWNER', 'seed-owner-goma-lake', 'seed-owner-goma-lake', 'DENY', 'seed-user-goma-owner')
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_users (id, home_city_id, status, role, email, phone, password_hash, first_name, last_name)
VALUES
    ('seed-user-platform-admin', 'GOMA', 'ACTIVE', 'staff', 'admin.platform@example.com', '+243 800 000 401', '$2y$10$.y3oDCulL5iVh6uD0XadVu.aGlLc7SIN9JuV9FSHVqmm2fB1qg13y', 'Amina', 'Nkosi'),
    ('seed-user-platform-kin', 'KIN', 'ACTIVE', 'staff', 'admin.kin@example.com', '+243 800 000 402', '$2y$10$.y3oDCulL5iVh6uD0XadVu.aGlLc7SIN9JuV9FSHVqmm2fB1qg13y', 'Patrick', 'Mbuyi')
ON CONFLICT (id) DO NOTHING;

UPDATE identity_users SET platform_owner = true WHERE id = 'seed-user-platform-admin';

INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-admin-properties-read', 'seed-user-platform-admin', 'properties.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-properties-moderate', 'seed-user-platform-admin', 'properties.moderate', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-properties-configure', 'seed-user-platform-admin', 'properties.configure', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-owners-review', 'seed-user-platform-admin', 'owners.review_applications', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-reviews-moderate', 'seed-user-platform-admin', 'reviews.moderate', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-reservations-read', 'seed-user-platform-admin', 'reservations.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-billing-read', 'seed-user-platform-admin', 'billing.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-billing-settlements', 'seed-user-platform-admin', 'billing.settlements', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-audit-read', 'seed-user-platform-admin', 'audit.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-analytics-read', 'seed-user-platform-admin', 'analytics.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-offers-moderate', 'seed-user-platform-admin', 'offers.moderate', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-reports-read', 'seed-user-platform-admin', 'reports.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-reports-decide', 'seed-user-platform-admin', 'reports.decide', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-plans-manage', 'seed-user-platform-admin', 'plans.manage', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-plans-approve', 'seed-user-platform-admin', 'plans.approve', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-agent-consumption', 'seed-user-platform-admin', 'agent.consumption.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-data-trash', 'seed-user-platform-admin', 'data.trash', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-data-purge', 'seed-user-platform-admin', 'data.purge', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-chat-support', 'seed-user-platform-admin', 'chat.support', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-chat-initiate', 'seed-user-platform-admin', 'chat.initiate', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-admin-pages-write', 'seed-user-platform-admin', 'pages.write', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-owners-review', 'seed-user-platform-kin', 'owners.review_applications', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-properties-read', 'seed-user-platform-kin', 'properties.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-reservations-read', 'seed-user-platform-kin', 'reservations.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-offers-moderate', 'seed-user-platform-kin', 'offers.moderate', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-reports-read', 'seed-user-platform-kin', 'reports.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-reports-decide', 'seed-user-platform-kin', 'reports.decide', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-plans-manage', 'seed-user-platform-kin', 'plans.manage', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-plans-approve', 'seed-user-platform-kin', 'plans.approve', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-agent-consumption', 'seed-user-platform-kin', 'agent.consumption.read', 'PLATFORM', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_invitations (id, owner_id, email, permissions, invited_by, status, expires_at, accepted_by, resolved_at, created_at)
VALUES
    ('seed-invite-goma-pending', 'seed-owner-goma-lake', 'invitee.desk@example.com', ARRAY['reservations.read', 'reservations.write', 'messages.write'], 'seed-user-goma-owner', 'PENDING', now() + interval '7 days', NULL, NULL, now() - interval '1 day'),
    ('seed-invite-goma-accepted', 'seed-owner-goma-lake', 'manager.lake@example.com', ARRAY['reservations.read'], 'seed-user-goma-owner', 'ACCEPTED', now() - interval '20 days', 'seed-user-goma-manager', now() - interval '21 days', now() - interval '28 days'),
    ('seed-invite-kin-expired', 'seed-owner-kin-river', 'former.desk@example.com', ARRAY['reservations.read'], 'seed-user-kin-owner', 'EXPIRED', now() - interval '2 days', NULL, now() - interval '2 days', now() - interval '9 days'),
    ('seed-invite-kin-revoked', 'seed-owner-kin-river', 'revoked.desk@example.com', ARRAY['analytics.read'], 'seed-user-kin-owner', 'REVOKED', now() + interval '3 days', NULL, now() - interval '1 day', now() - interval '4 days')
ON CONFLICT (id) DO NOTHING;
