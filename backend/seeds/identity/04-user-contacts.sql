UPDATE identity_users
SET email = COALESCE(email, 'goma.owner@example.com'),
    phone = COALESCE(phone, '+243 800 000 101')
WHERE id = 'seed-user-goma-owner';

UPDATE identity_users
SET email = COALESCE(email, 'kin.owner@example.com'),
    phone = COALESCE(phone, '+243 800 000 102')
WHERE id = 'seed-user-kin-owner';

INSERT INTO identity_users (id, home_city_id, status, email, preferred_language)
VALUES ('seed-user-goma-email-fr', 'GOMA', 'ACTIVE', 'guest.fr@example.com', 'fr')
ON CONFLICT (id) DO NOTHING;
