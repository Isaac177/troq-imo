INSERT INTO currency_rates (id, currency, cdf_per_unit, effective_from, status, note, created_by, version, created_at, updated_at)
VALUES
    ('seed-rate-usd-1', 'USD', 2650.0000, now() - interval '120 days', 'ARCHIVED', 'Opening rate', 'seed-user-platform-admin', 1, now() - interval '120 days', now() - interval '120 days'),
    ('seed-rate-usd-2', 'USD', 2720.0000, now() - interval '60 days', 'ARCHIVED', 'Market moved up', 'seed-user-platform-admin', 1, now() - interval '60 days', now() - interval '60 days'),
    ('seed-rate-usd-typo', 'USD', 28000.0000, now() - interval '30 days', 'ARCHIVED', 'Entered with an extra zero', 'seed-user-platform-admin', 2, now() - interval '30 days', now() - interval '30 days'),
    ('seed-rate-usd-3', 'USD', 2800.0000, now() - interval '14 days', 'ACTIVE', 'Bank rate of the month', 'seed-user-platform-admin', 1, now() - interval '14 days', now() - interval '14 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO plan_payments (id, city_id, owner_id, plan_id, amount_cdf, currency, charged_amount, rate_scaled, status, method, payment_ref, note, reason_code, requested_by, decided_by, decided_at, created_at, record_number)
VALUES
    ('seed-payment-usd-goma-pending', 'GOMA', 'seed-owner-goma-lowcredit', 'seed-plan-pro', 45000, 'USD', 1608, 28000000, 'PENDING', 'MANUAL', 'USD-GOMA-0001', 'Paid in dollars at the agency', NULL, 'seed-user-goma-owner', NULL, NULL, now() - interval '2 hours', 101),
    ('seed-payment-usd-kin-approved', 'KIN', 'seed-owner-kin-river', 'seed-plan-agency', 100000, 'USD', 3572, 28000000, 'APPROVED', 'MANUAL', 'USD-KIN-0001', 'Dollar transfer confirmed', NULL, 'seed-user-kin-owner', 'seed-user-platform-admin', now() - interval '2 days', now() - interval '3 days', 101),
    ('seed-payment-usd-kin-rejected', 'KIN', 'seed-owner-kin-ngaliema', 'seed-plan-starter', 25000, 'USD', 920, 27200000, 'REJECTED', 'MANUAL', 'USD-KIN-0002', 'Only 5 dollars received', 'AMOUNT_MISMATCH', 'seed-user-kin-ngaliema-manager', 'seed-user-platform-admin', now() - interval '20 days', now() - interval '21 days', 102)
ON CONFLICT (id) DO NOTHING;

INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'PLAN_PAYMENT', city_id, MAX(record_number) FROM plan_payments GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = GREATEST(kernel_number_counters.last_value, EXCLUDED.last_value);

INSERT INTO agent_credit_purchases (id, city_id, owner_id, user_id, credits, cdf_per_credit, amount_cdf, currency, charged_amount, rate_scaled, provider, phone, status, payment_ref, reason, ledger_id, decided_by, decided_at, created_at, updated_at, version, record_number)
VALUES
    ('seed-credit-buy-usd-goma-1', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 1000, 50, 50000, 'USD', 1786, 28000000, 'MPESA', '+243810000101', 'PENDING', NULL, NULL, NULL, NULL, NULL, now() - interval '30 minutes', now() - interval '30 minutes', 1, 101),
    ('seed-credit-buy-usd-goma-2', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 100, 50, 5000, 'USD', 179, 28000000, 'ORANGE', '+243820000102', 'FAILED', NULL, 'Payment not received', NULL, 'seed-staff', now() - interval '4 days', now() - interval '4 days', now() - interval '4 days', 2, 102)
ON CONFLICT (id) DO NOTHING;

INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'CREDIT_PURCHASE', city_id, MAX(record_number) FROM agent_credit_purchases GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = GREATEST(kernel_number_counters.last_value, EXCLUDED.last_value);

INSERT INTO stay_credit_topups (id, city_id, "operatorId", reference, amount, currency, charged_amount, rate_scaled, provider, phone, state, "depositId", reason, "requestedByUserId", "createdAt", "settledAt", "updatedAt")
VALUES
    ('seed-topup-goma-usd-completed', 'GOMA', 'seed-owner-goma-lake', 'seed-topup-ref-goma-usd-completed', 280000.00, 'USD', 10000, 28000000, 'MPESA', '+243810000101', 'COMPLETED', 'seed-momo-ref-usd-1', NULL, 'seed-user-goma-owner', '2026-12-01T10:25:00Z', '2026-12-01T10:30:00Z', '2026-12-01T10:30:00Z'),
    ('seed-topup-goma-usd-pending', 'GOMA', 'seed-owner-goma-lake', 'seed-topup-ref-goma-usd-pending', 140000.00, 'USD', 5000, 28000000, 'AIRTEL', '+243990000103', 'PENDING', NULL, NULL, 'seed-user-goma-owner', '2026-12-06T08:00:00Z', NULL, '2026-12-06T08:00:00Z')
ON CONFLICT (id) DO NOTHING;
