INSERT INTO identity_users (id, home_city_id, status, role)
VALUES
    ('seed-user-goma-buyer', 'GOMA', 'ACTIVE', 'guest'),
    ('seed-user-goma-buyer-2', 'GOMA', 'ACTIVE', 'guest'),
    ('seed-user-kin-buyer', 'KIN', 'ACTIVE', 'guest'),
    ('seed-user-kin-buyer-2', 'KIN', 'ACTIVE', 'guest')
ON CONFLICT (id) DO NOTHING;

UPDATE identity_users SET first_name = 'Amani', last_name = 'Kasereka'
WHERE id = 'seed-user-goma-buyer' AND first_name IS NULL;

UPDATE identity_users SET first_name = 'Clarisse', last_name = 'Mumbere'
WHERE id = 'seed-user-goma-buyer-2' AND first_name IS NULL;

UPDATE identity_users SET first_name = 'Patrick', last_name = 'Ilunga'
WHERE id = 'seed-user-kin-buyer' AND first_name IS NULL;

UPDATE identity_users SET first_name = 'Sarah', last_name = 'Mbala'
WHERE id = 'seed-user-kin-buyer-2' AND first_name IS NULL;

UPDATE owners SET whatsapp_number = '+243800000101'
WHERE id = 'seed-owner-goma-lake' AND whatsapp_number IS NULL;

UPDATE owners SET whatsapp_number = '+243810000102'
WHERE id = 'seed-owner-kin-river' AND whatsapp_number IS NULL;
