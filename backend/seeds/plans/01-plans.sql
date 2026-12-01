INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days, is_free, position, status)
VALUES
    ('seed-plan-starter', 'starter', 'Starter', 'Démarrage', 5, 25000, 30, false, 10, 'ACTIVE'),
    ('seed-plan-pro', 'pro', 'Pro', 'Pro', 10, 45000, 30, false, 20, 'ACTIVE'),
    ('seed-plan-agency', 'agency', 'Agency', 'Agence', 25, 100000, 30, false, 30, 'ACTIVE'),
    ('seed-plan-business', 'business', 'Business', 'Entreprise', 50, 180000, 30, false, 35, 'ACTIVE'),
    ('seed-plan-pro-annual', 'pro_annual', 'Pro yearly', 'Pro annuel', 10, 450000, 365, false, 25, 'ACTIVE'),
    ('seed-plan-legacy', 'legacy', 'Legacy 3', 'Ancien 3', 3, 15000, 30, false, 40, 'ARCHIVED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO plan_payments (id, city_id, owner_id, plan_id, amount_cdf, status, method, payment_ref, note, reason_code, requested_by, decided_by, decided_at, created_at, record_number)
VALUES
    ('seed-payment-goma-lake-pro', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-pro', 45000, 'APPROVED', 'MANUAL', 'MM-GOMA-0001', 'Mobile money transfer confirmed', NULL, 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '10 days', now() - interval '11 days', 7),
    ('seed-payment-goma-lake-rejected', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-agency', 100000, 'REJECTED', 'MANUAL', 'MM-GOMA-0000', 'Amount not received', 'PAYMENT_NOT_RECEIVED', 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '20 days', now() - interval '21 days', 4),
    ('seed-payment-goma-lake-agency-pending', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-agency', 100000, 'PENDING', 'MANUAL', 'MM-GOMA-0120', 'Upgrade for the new villa posts', NULL, 'seed-user-goma-owner', NULL, NULL, now() - interval '3 hours', 9),
    ('seed-payment-goma-lowcredit-starter', 'GOMA', 'seed-owner-goma-lowcredit', 'seed-plan-starter', 25000, 'APPROVED', 'MANUAL', 'AIRTEL-77120', 'Paid at the Airtel kiosk', NULL, 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '27 days', now() - interval '28 days', 3),
    ('seed-payment-goma-lowcredit-cancelled', 'GOMA', 'seed-owner-goma-lowcredit', 'seed-plan-business', 180000, 'CANCELLED', 'MANUAL', 'AIRTEL-70001', 'Sent by mistake', NULL, 'seed-user-goma-owner', NULL, NULL, now() - interval '41 days', 2),
    ('seed-payment-goma-nocredit-starter', 'GOMA', 'seed-owner-goma-nocredit', 'seed-plan-starter', 25000, 'APPROVED', 'MANUAL', 'MPESA-55120', 'M-Pesa transfer', NULL, 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '12 days', now() - interval '13 days', 6),
    ('seed-payment-goma-nocredit-pro-mismatch', 'GOMA', 'seed-owner-goma-nocredit', 'seed-plan-pro', 45000, 'REJECTED', 'MANUAL', 'MPESA-55001', 'Sent 25,000 instead of 45,000', 'AMOUNT_MISMATCH', 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '15 days', now() - interval '16 days', 5),
    ('seed-payment-goma-zerocredit-pro-old', 'GOMA', 'seed-owner-goma-zerocredit', 'seed-plan-pro', 45000, 'APPROVED', 'MANUAL', 'MM-GOMA-0090', 'First paid month', NULL, 'seed-user-goma-owner', 'seed-user-platform-admin', now() - interval '70 days', now() - interval '71 days', 1),
    ('seed-payment-goma-zerocredit-starter-pending', 'GOMA', 'seed-owner-goma-zerocredit', 'seed-plan-starter', 25000, 'PENDING', 'MANUAL', 'MM-GOMA-0133', 'Renewal after the pause', NULL, 'seed-user-goma-owner', NULL, NULL, now() - interval '1 days', 8),
    ('seed-payment-kin-river-starter', 'KIN', 'seed-owner-kin-river', 'seed-plan-starter', 25000, 'PENDING', 'MANUAL', 'MM-KIN-0002', 'Transfer sent this morning', NULL, 'seed-user-kin-owner', NULL, NULL, now() - interval '1 days', 5),
    ('seed-payment-kin-river-business', 'KIN', 'seed-owner-kin-river', 'seed-plan-business', 180000, 'APPROVED', 'MANUAL', 'MM-KIN-0100', 'Orange Money confirmation attached', NULL, 'seed-user-kin-owner', 'seed-user-platform-admin', now() - interval '5 days', now() - interval '6 days', 4),
    ('seed-payment-kin-river-pro-ref', 'KIN', 'seed-owner-kin-river', 'seed-plan-pro', 45000, 'REJECTED', 'MANUAL', 'MM-KIN-0099', 'Reference typed twice', 'REFERENCE_INVALID', 'seed-user-kin-owner', 'seed-user-platform-admin', now() - interval '9 days', now() - interval '10 days', 3),
    ('seed-payment-kin-ngaliema-annual', 'KIN', 'seed-owner-kin-ngaliema', 'seed-plan-pro-annual', 450000, 'APPROVED', 'MANUAL', 'BANK-KIN-4410', 'Bank transfer for the year', NULL, 'seed-user-kin-ngaliema-manager', 'seed-user-platform-admin', now() - interval '65 days', now() - interval '66 days', 2),
    ('seed-payment-kin-ngaliema-agency-pending', 'KIN', 'seed-owner-kin-ngaliema', 'seed-plan-agency', 100000, 'PENDING', 'MANUAL', 'MM-KIN-0150', 'Need room for the new building', NULL, 'seed-user-kin-ngaliema-manager', NULL, NULL, now() - interval '3 hours', 6),
    ('seed-payment-kin-ngaliema-dup', 'KIN', 'seed-owner-kin-ngaliema', 'seed-plan-starter', 25000, 'REJECTED', 'MANUAL', 'MM-KIN-0098', 'Sent twice', 'DUPLICATE_REQUEST', 'seed-user-kin-ngaliema-manager', 'seed-user-platform-admin', now() - interval '79 days', now() - interval '80 days', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO owner_plan_subscriptions (id, city_id, owner_id, plan_id, status, started_at, ends_at, payment_id)
VALUES
    ('seed-subscription-goma-lake-pro', 'GOMA', 'seed-owner-goma-lake', 'seed-plan-pro', 'ACTIVE', now() - interval '10 days', now() + interval '20 days', 'seed-payment-goma-lake-pro'),
    ('seed-subscription-goma-lowcredit-starter', 'GOMA', 'seed-owner-goma-lowcredit', 'seed-plan-starter', 'ACTIVE', now() - interval '27 days', now() + interval '3 days', 'seed-payment-goma-lowcredit-starter'),
    ('seed-subscription-goma-nocredit-starter', 'GOMA', 'seed-owner-goma-nocredit', 'seed-plan-starter', 'ACTIVE', now() - interval '12 days', now() + interval '18 days', 'seed-payment-goma-nocredit-starter'),
    ('seed-subscription-goma-zerocredit-pro-old', 'GOMA', 'seed-owner-goma-zerocredit', 'seed-plan-pro', 'EXPIRED', now() - interval '70 days', now() - interval '40 days', 'seed-payment-goma-zerocredit-pro-old'),
    ('seed-subscription-kin-river-business', 'KIN', 'seed-owner-kin-river', 'seed-plan-business', 'ACTIVE', now() - interval '5 days', now() + interval '25 days', 'seed-payment-kin-river-business'),
    ('seed-subscription-kin-ngaliema-annual', 'KIN', 'seed-owner-kin-ngaliema', 'seed-plan-pro-annual', 'ACTIVE', now() - interval '65 days', now() + interval '300 days', 'seed-payment-kin-ngaliema-annual')
ON CONFLICT (id) DO NOTHING;
