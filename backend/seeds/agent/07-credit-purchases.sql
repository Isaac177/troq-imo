INSERT INTO agent_credit_purchases (id, city_id, owner_id, user_id, credits, cdf_per_credit, amount_cdf, provider, phone, status, payment_ref, reason, ledger_id, decided_by, decided_at, created_at, updated_at, version, record_number)
VALUES
    ('seed-credit-buy-goma-1', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 5000, 50, 250000, 'MPESA', '+243810000101', 'COMPLETED', 'MP-SEED-0001', NULL, 'seed-credit-topup-goma-1', 'seed-staff', now() - interval '20 days', now() - interval '20 days', now() - interval '20 days', 2, 1),
    ('seed-credit-buy-goma-2', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 1000, 50, 50000, 'ORANGE', '+243820000102', 'COMPLETED', 'OM-SEED-0002', NULL, 'seed-credit-topup-goma-2', 'seed-staff', now() - interval '3 days', now() - interval '3 days', now() - interval '3 days', 2, 4),
    ('seed-credit-buy-goma-3', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 500, 50, 25000, 'AIRTEL', '+243970000103', 'PENDING', NULL, NULL, NULL, NULL, NULL, now() - interval '2 hours', now() - interval '2 hours', 1, 5),
    ('seed-credit-buy-goma-4', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 100, 50, 5000, 'MPESA', '+243810000101', 'FAILED', NULL, 'Payment not received', NULL, 'seed-staff', now() - interval '6 days', now() - interval '6 days', now() - interval '6 days', 2, 3),
    ('seed-credit-buy-goma-5', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 100, 50, 5000, 'ORANGE', '+243820000102', 'CANCELLED', NULL, NULL, NULL, NULL, NULL, now() - interval '8 days', now() - interval '8 days', 2, 2),
    ('seed-credit-buy-kin-1', 'KIN', 'seed-owner-kin-river', 'seed-user-kin-owner', 5000, 40, 200000, 'MPESA', '+243990000201', 'PENDING', NULL, NULL, NULL, NULL, NULL, now() - interval '1 hour', now() - interval '1 hour', 1, 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'CREDIT_PURCHASE', city_id, MAX(record_number) FROM agent_credit_purchases GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = GREATEST(kernel_number_counters.last_value, EXCLUDED.last_value);
