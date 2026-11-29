INSERT INTO identity_users (id, home_city_id, status, role, first_name, last_name)
VALUES
    ('seed-user-goma-buyer-3', 'GOMA', 'ACTIVE', 'guest', 'Jean-Baptiste', 'Kambale'),
    ('seed-user-goma-buyer-4', 'GOMA', 'ACTIVE', 'guest', 'Neema', 'Bahati'),
    ('seed-user-goma-buyer-5', 'GOMA', 'ACTIVE', 'guest', 'Eric', 'Mulumba'),
    ('seed-user-goma-buyer-6', 'GOMA', 'ACTIVE', 'guest', 'Grace', 'Safari'),
    ('seed-user-kin-buyer-3', 'KIN', 'ACTIVE', 'guest', 'Dieudonné', 'Tshimanga'),
    ('seed-user-kin-buyer-4', 'KIN', 'ACTIVE', 'guest', 'Merveille', 'Lukusa'),
    ('seed-user-kin-buyer-5', 'KIN', 'ACTIVE', 'guest', 'Joël', 'Kabongo'),
    ('seed-user-kin-buyer-6', 'KIN', 'ACTIVE', 'guest', 'Chantal', 'Nzuzi')
ON CONFLICT (id) DO NOTHING;
