INSERT INTO identity_agreement_versions (id, agreement_code, version, status, title_en, title_fr, body_en, body_fr, published_at)
VALUES (
    'seed-agreement-host-terms-v1',
    'HOST_AGREEMENT',
    1,
    'PUBLISHED',
    'Mungini host terms',
    'Conditions hôte Mungini',
    'You agree to keep listing information accurate, honour confirmed reservations, and pay the agreed commission from your credit balance. Mungini may suspend a listing that breaches these terms.',
    'Vous vous engagez à tenir les informations de vos annonces exactes, à honorer les réservations confirmées et à payer la commission convenue depuis votre solde de crédits. Mungini peut suspendre une annonce qui enfreint ces conditions.',
    now() - interval '20 days'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_agreement_acceptances (id, host_id, version_id, accepted_by_user_id, accepted_at)
VALUES ('seed-agreement-accept-goma', 'seed-host-goma-lake', 'seed-agreement-host-terms-v1', 'seed-user-goma-host', now() - interval '18 days')
ON CONFLICT (host_id, version_id) DO NOTHING;

INSERT INTO identity_users (id, home_city_id, status, role, email, phone, password_hash, first_name, last_name)
VALUES ('seed-user-kin-ngaliema-manager', 'KIN', 'ACTIVE', 'host', 'ngaliema.manager@example.com', '+243 800 000 205', '$2y$10$.y3oDCulL5iVh6uD0XadVu.aGlLc7SIN9JuV9FSHVqmm2fB1qg13y', 'Chantal', 'Mwamba')
ON CONFLICT (id) DO NOTHING;

INSERT INTO host_members (id, host_id, user_id, is_owner, status, removed_at)
VALUES ('seed-member-kin-ngaliema-manager', 'seed-host-kin-ngaliema', 'seed-user-kin-ngaliema-manager', false, 'ACTIVE', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity_grants (id, user_id, permission, scope_type, scope_id, host_id, expires_at)
VALUES
    ('seed-grant-kin-ngaliema-manager-read', 'seed-user-kin-ngaliema-manager', 'properties.read', 'HOST', 'seed-host-kin-ngaliema', 'seed-host-kin-ngaliema', NULL),
    ('seed-grant-kin-ngaliema-manager-reservations', 'seed-user-kin-ngaliema-manager', 'reservations.read', 'HOST', 'seed-host-kin-ngaliema', 'seed-host-kin-ngaliema', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO host_ownership_transfers (id, host_id, from_user_id, to_user_id, status, requested_at, expires_at, resolved_at)
VALUES
    ('seed-transfer-kin-pending', 'seed-host-kin-ngaliema', 'seed-user-kin-applicant', 'seed-user-kin-ngaliema-manager', 'PENDING', now() - interval '1 day', now() + interval '6 days', NULL),
    ('seed-transfer-goma-cancelled', 'seed-host-goma-lake', 'seed-user-goma-host', 'seed-user-goma-manager', 'CANCELLED', now() - interval '12 days', now() - interval '5 days', now() - interval '10 days')
ON CONFLICT (id) DO NOTHING;
