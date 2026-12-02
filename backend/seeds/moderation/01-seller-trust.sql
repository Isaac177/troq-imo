INSERT INTO seller_trust (owner_id) SELECT id FROM owners WHERE id LIKE 'seed-owner-%' ON CONFLICT (owner_id) DO NOTHING;

UPDATE seller_trust SET verification_level = v.level, updated_at = now()
FROM (VALUES
    ('seed-owner-goma-c1', 'PHONE'),
    ('seed-owner-goma-c2', 'ID'),
    ('seed-owner-goma-c3', 'NONE'),
    ('seed-owner-goma-talent', 'BUSINESS'),
    ('seed-owner-kin-talent', 'BUSINESS')
) AS v (owner_id, level)
WHERE seller_trust.owner_id = v.owner_id;

INSERT INTO seller_trust_events (id, owner_id, kind, reason_code, note, level, expires_at, revoked_at, revoked_by, created_by, created_at)
SELECT v.id, v.owner_id, v.kind, v.reason_code, v.note, v.level,
       now() + v.expire_days * interval '1 day',
       CASE WHEN v.revoked THEN now() - interval '2 days' END,
       CASE WHEN v.revoked THEN 'seed-staff' END,
       'seed-staff', now() - v.age_days * interval '1 day'
FROM (VALUES
    ('seed-trust-ev-1', 'seed-owner-goma-c2', 'VERIFICATION', NULL, 'Identity document checked', 'ID', NULL::int, false, 20),
    ('seed-trust-ev-2', 'seed-owner-goma-c3', 'STRIKE', 'SPAM', 'Repeated identical posts', NULL, 150, false, 30),
    ('seed-trust-ev-3', 'seed-owner-goma-c3', 'STRIKE', 'WRONG_CATEGORY', 'Phone listed under fashion', NULL, 160, false, 12),
    ('seed-trust-ev-4', 'seed-owner-goma-c3', 'STRIKE', 'FRAUD', 'Reported twice, reviewed and dismissed', NULL, 170, true, 8),
    ('seed-trust-ev-5', 'seed-owner-kin-c3', 'STRIKE', 'SPAM', 'Posting velocity', NULL, 175, false, 5)
) AS v (id, owner_id, kind, reason_code, note, level, expire_days, revoked, age_days)
WHERE EXISTS (SELECT 1 FROM owners o WHERE o.id = v.owner_id)
ON CONFLICT (id) DO NOTHING;
