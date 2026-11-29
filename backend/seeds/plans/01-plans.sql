INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days, is_free, position, status)
VALUES
    ('seed-plan-starter', 'starter', 'Starter', 'Démarrage', 5, 25000, 30, false, 10, 'ACTIVE'),
    ('seed-plan-pro', 'pro', 'Pro', 'Pro', 10, 45000, 30, false, 20, 'ACTIVE'),
    ('seed-plan-agency', 'agency', 'Agency', 'Agence', 25, 100000, 30, false, 30, 'ACTIVE'),
    ('seed-plan-legacy', 'legacy', 'Legacy 3', 'Ancien 3', 3, 15000, 30, false, 40, 'ARCHIVED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO plan_payments (id, city_id, owner_id, plan_id, amount_cdf, status, method, payment_ref, note, reason_code, requested_by, decided_by, decided_at, created_at)
VALUES
    ('seed-payment-goma-lake-pro', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-pro', 45000, 'APPROVED', 'MANUAL', 'MM-GOMA-0001', 'Mobile money transfer confirmed', NULL, 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '10 days', now() - interval '11 days'),
    ('seed-payment-kin-river-starter', 'KIN', 'seed-owner-kin-river', 'seed-plan-starter', 25000, 'PENDING', 'MANUAL', 'MM-KIN-0002', 'Transfer sent this morning', NULL, 'seed-user-kin-owner', NULL, NULL, now() - interval '1 day'),
    ('seed-payment-goma-lake-rejected', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-agency', 100000, 'REJECTED', 'MANUAL', 'MM-GOMA-0000', 'Amount not received', 'PAYMENT_NOT_RECEIVED', 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '20 days', now() - interval '21 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO owner_plan_subscriptions (id, city_id, owner_id, plan_id, status, started_at, ends_at, payment_id)
VALUES
    ('seed-subscription-goma-lake-pro', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-pro', 'ACTIVE', now() - interval '10 days', now() + interval '20 days', 'seed-payment-goma-lake-pro')
ON CONFLICT (id) DO NOTHING;
