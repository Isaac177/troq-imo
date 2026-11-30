INSERT INTO identity_users (id, home_city_id, status, role, email, phone, password_hash, first_name, last_name)
VALUES
    ('seed-user-platform-support', 'GOMA', 'ACTIVE', 'staff', 'support.platform@example.com', '+243 800 000 403', '$2y$10$.y3oDCulL5iVh6uD0XadVu.aGlLc7SIN9JuV9FSHVqmm2fB1qg13y', 'Joseph', 'Mapendo')
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, owner_id, expires_at)
VALUES
    ('seed-grant-admin-users-manage', 'seed-user-platform-admin', 'users.manage', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-kin-users-manage', 'seed-user-platform-kin', 'users.manage', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-support-properties-read', 'seed-user-platform-support', 'properties.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-support-offers-read', 'seed-user-platform-support', 'offers.read', 'PLATFORM', NULL, NULL, NULL),
    ('seed-grant-support-reports-read', 'seed-user-platform-support', 'reports.read', 'PLATFORM', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
