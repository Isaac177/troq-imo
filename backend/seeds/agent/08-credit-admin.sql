UPDATE agent_credit_ledger SET credits = 5000 WHERE id = 'seed-credit-topup-goma-1' AND credits IS NULL;
UPDATE agent_credit_ledger SET credits = 1000 WHERE id = 'seed-credit-topup-goma-2' AND credits IS NULL;
UPDATE agent_credit_ledger SET credits = 6 WHERE id = 'seed-credit-charge-goma-1' AND credits IS NULL;
UPDATE agent_credit_ledger SET credits = 9 WHERE id = 'seed-credit-charge-goma-2' AND credits IS NULL;
UPDATE agent_credit_ledger SET credits = 2500 WHERE id = 'seed-credit-topup-kin-1' AND credits IS NULL;
UPDATE agent_credit_ledger SET credits = -50, note = 'Correction after a duplicated top-up', created_by = 'seed-user-platform-kin' WHERE id = 'seed-credit-adjust-kin-1' AND credits IS NULL;

INSERT INTO agent_tasks (id, city_id, owner_id, user_id, user_role, status, request, locale, allow_submit, summary, error_code, current_step, step_count, model, provider, input_tokens, output_tokens, credits, cost_cdf, created_at, updated_at)
VALUES
    ('seed-agent-task-hist-g1', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', 'Draft a sale post for the plot near the airport', 'en', false, 'The sale post draft is ready.', NULL, 'finish', 5, 'anthropic/claude-haiku-5.5', 'openrouter', 3200, 410, 8, 400, now() - interval '12 days', now() - interval '12 days'),
    ('seed-agent-task-hist-g2', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', 'Rewrite the descriptions of my three apartments', 'en', false, 'Three descriptions were rewritten.', NULL, 'finish', 7, 'anthropic/claude-haiku-5.5', 'openrouter', 6100, 900, 14, 700, now() - interval '9 days', now() - interval '9 days'),
    ('seed-agent-task-hist-g3', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'FAILED', 'Compare my posts with similar ones', 'en', false, NULL, 'AGENT_OUTPUT_INVALID', 'model', 1, 'anthropic/claude-haiku-5.5', 'openrouter', 0, 0, 0, 0, now() - interval '9 days', now() - interval '9 days'),
    ('seed-agent-task-hist-g4', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', 'Quelle est la difference entre mes deux annonces ?', 'fr', false, 'Les deux annonces ont ete comparees.', NULL, 'finish', 3, 'anthropic/claude-haiku-5.5', 'openrouter', 1500, 200, 4, 200, now() - interval '7 days', now() - interval '7 days'),
    ('seed-agent-task-hist-g5', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', 'Create posts for all my ready properties', 'en', true, 'Four post drafts were created.', NULL, 'finish', 9, 'anthropic/claude-haiku-5.5', 'openrouter', 8800, 1200, 20, 1000, now() - interval '2 days', now() - interval '2 days'),
    ('seed-agent-task-hist-k1', 'KIN', 'seed-owner-kin-river', 'seed-user-kin-owner', 'owner', 'COMPLETED', 'Prepare a rental post for the studio in Gombe', 'en', false, 'The rental post draft is ready.', NULL, 'finish', 5, 'anthropic/claude-haiku-5.5', 'openrouter', 4000, 600, 10, 400, now() - interval '15 days', now() - interval '15 days'),
    ('seed-agent-task-hist-k2', 'KIN', 'seed-owner-kin-river', 'seed-user-kin-owner', 'owner', 'COMPLETED', 'Add the photos of the new room to my property', 'en', false, 'Photos were attached.', NULL, 'finish', 4, 'anthropic/claude-haiku-5.5', 'openrouter', 2500, 300, 6, 240, now() - interval '6 days', now() - interval '6 days'),
    ('seed-agent-task-hist-k3', 'KIN', 'seed-owner-kin-river', 'seed-user-kin-owner', 'owner', 'FAILED', 'Create a sale post for the house', 'en', false, NULL, 'AGENT_PROVIDER_UNAVAILABLE', 'provider', 1, 'anthropic/claude-haiku-5.5', 'openrouter', 0, 0, 0, 0, now() - interval '1 day', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, task_id, credits, note, created_by, created_at, record_number)
VALUES
    ('seed-credit-charge-hist-g1', 'GOMA', 'seed-owner-goma-lake', 'CHARGE', -400, 'seed-agent-task-hist-g1', 8, NULL, NULL, now() - interval '12 days', 4),
    ('seed-credit-charge-hist-g2', 'GOMA', 'seed-owner-goma-lake', 'CHARGE', -700, 'seed-agent-task-hist-g2', 14, NULL, NULL, now() - interval '9 days', 5),
    ('seed-credit-charge-hist-g4', 'GOMA', 'seed-owner-goma-lake', 'CHARGE', -200, 'seed-agent-task-hist-g4', 4, NULL, NULL, now() - interval '7 days', 6),
    ('seed-credit-charge-hist-g5', 'GOMA', 'seed-owner-goma-lake', 'CHARGE', -1000, 'seed-agent-task-hist-g5', 20, NULL, NULL, now() - interval '2 days', 9),
    ('seed-credit-grant-goma-1', 'GOMA', 'seed-owner-goma-lake', 'ADJUSTMENT', 5000, NULL, 100, 'Welcome gift for early adopters', 'seed-user-platform-admin', now() - interval '14 days', 2),
    ('seed-credit-remove-goma-1', 'GOMA', 'seed-owner-goma-lake', 'ADJUSTMENT', -1000, NULL, -20, 'Reversal of a mistaken grant', 'seed-user-platform-admin', now() - interval '13 days', 3),
    ('seed-credit-charge-hist-k1', 'KIN', 'seed-owner-kin-river', 'CHARGE', -400, 'seed-agent-task-hist-k1', 10, NULL, NULL, now() - interval '15 days', 1),
    ('seed-credit-charge-hist-k2', 'KIN', 'seed-owner-kin-river', 'CHARGE', -240, 'seed-agent-task-hist-k2', 6, NULL, NULL, now() - interval '6 days', 3),
    ('seed-credit-grant-kin-1', 'KIN', 'seed-owner-kin-river', 'ADJUSTMENT', 1600, NULL, 40, 'Support goodwill after a failed task', 'seed-user-platform-kin', now() - interval '1 day', 5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'LEDGER_ENTRY', city_id, MAX(record_number) FROM (
    SELECT city_id, record_number FROM agent_credit_ledger
    UNION ALL
    SELECT city_id, record_number FROM stay_credit_entries
) all_entries GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = GREATEST(kernel_number_counters.last_value, EXCLUDED.last_value);

INSERT INTO agent_owner_terms (owner_id, cdf_per_credit, assistant_enabled)
VALUES ('seed-owner-kin-ngaliema', NULL, false)
ON CONFLICT (owner_id) DO NOTHING;
