INSERT INTO stay_credit_topups (id, city_id, "operatorId", reference, amount, provider, phone, state, "depositId", reason, "requestedByUserId", "createdAt", "settledAt", "updatedAt")
VALUES
    ('seed-topup-goma-completed', 'GOMA', 'seed-owner-goma-lake', 'seed-topup-ref-goma-completed', 300000.00, 'MPESA', '+243810000101', 'COMPLETED', 'seed-momo-ref-0920', NULL, 'seed-user-goma-owner', '2026-09-20T10:25:00Z', '2026-09-20T10:30:00Z', '2026-09-20T10:30:00Z'),
    ('seed-topup-goma-declined', 'GOMA', 'seed-owner-goma-lake', 'seed-topup-ref-goma-declined', 50000.00, 'ORANGE', '+243840000102', 'FAILED', 'seed-deposit-declined', 'declined', 'seed-user-goma-owner', '2026-11-10T14:00:00Z', '2026-11-10T14:02:00Z', '2026-11-10T14:02:00Z'),
    ('seed-topup-goma-pending', 'GOMA', 'seed-owner-goma-lake', 'seed-topup-ref-goma-pending', 100000.00, 'AIRTEL', '+243990000103', 'PENDING', NULL, NULL, 'seed-user-goma-owner', '2026-12-05T09:00:00Z', NULL, '2026-12-05T09:00:00Z'),
    ('seed-topup-goma-provider-error', 'GOMA', 'seed-owner-goma-lake', 'seed-topup-ref-goma-provider-error', 25000.00, 'MPESA', '+243810000104', 'FAILED', NULL, 'provider_error', 'seed-user-goma-owner', '2026-11-20T08:00:00Z', '2026-11-20T08:00:01Z', '2026-11-20T08:00:01Z'),
    ('seed-topup-goma-low-mismatch', 'GOMA', 'seed-owner-goma-lowcredit', 'seed-topup-ref-goma-low-mismatch', 40000.00, 'ORANGE', '+243840000105', 'FAILED', 'seed-deposit-mismatch', 'amount_mismatch', 'seed-user-goma-owner', '2026-11-25T16:00:00Z', '2026-11-25T16:03:00Z', '2026-11-25T16:03:00Z')
ON CONFLICT (id) DO NOTHING;
