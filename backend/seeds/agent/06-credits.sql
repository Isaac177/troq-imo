INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, task_id, created_at, record_number)
VALUES
    ('seed-credit-topup-goma-1', 'GOMA', 'seed-owner-goma-lake', 'TOPUP', 250000, NULL, now() - interval '20 days', 1),
    ('seed-credit-topup-goma-2', 'GOMA', 'seed-owner-goma-lake', 'TOPUP', 50000, NULL, now() - interval '3 days', 8),
    ('seed-credit-charge-goma-1', 'GOMA', 'seed-owner-goma-lake', 'CHARGE', -300, 'seed-agent-task-completed', now() - interval '3 days', 7),
    ('seed-credit-charge-goma-2', 'GOMA', 'seed-owner-goma-lake', 'CHARGE', -450, 'seed-agent-task-table', now() - interval '4 hours', 10),
    ('seed-credit-topup-kin-1', 'KIN', 'seed-owner-kin-river', 'TOPUP', 100000, NULL, now() - interval '10 days', 2),
    ('seed-credit-adjust-kin-1', 'KIN', 'seed-owner-kin-river', 'ADJUSTMENT', -2000, NULL, now() - interval '2 days', 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_owner_terms (owner_id, cdf_per_credit, assistant_enabled)
VALUES ('seed-owner-kin-river', 40, true)
ON CONFLICT (owner_id) DO NOTHING;

UPDATE agent_tasks SET credits = 6, cost_cdf = 300 WHERE id = 'seed-agent-task-completed' AND credits = 0;
UPDATE agent_tasks SET credits = 9, cost_cdf = 450 WHERE id = 'seed-agent-task-table' AND credits = 0;
