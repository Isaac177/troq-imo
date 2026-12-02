INSERT INTO agent_tasks (id, city_id, owner_id, user_id, user_role, status, request, locale, allow_submit, summary, error_code, current_step, step_count, model, provider, input_tokens, output_tokens, created_at, updated_at)
VALUES
    ('seed-agent-task-completed', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', 'Create a long-term rental post for my lakeside apartment at 800000 CDF per month', 'en', true, 'The rental post draft was created and is ready for your review.', NULL, 'finish', 4, 'seed-model', 'seed-provider', 5200, 640, now() - interval '3 days', now() - interval '3 days'),
    ('seed-agent-task-needs-info', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'NEEDS_INFORMATION', 'Prepare a sale post for the villa', 'en', false, NULL, NULL, 'ask_owner', 2, 'seed-model', 'seed-provider', 2100, 180, now() - interval '2 hours', now() - interval '2 hours'),
    ('seed-agent-task-queued', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'QUEUED', 'Check why my paused post cannot be resumed', 'en', false, NULL, NULL, NULL, 0, NULL, NULL, 0, 0, now() - interval '1 minute', now() - interval '1 minute'),
    ('seed-agent-task-failed', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'FAILED', 'Cree une annonce de vente pour mon terrain', 'fr', false, NULL, 'AGENT_PROVIDER_UNAVAILABLE', 'provider', 1, 'seed-model', 'seed-provider', 800, 0, now() - interval '1 day', now() - interval '1 day'),
    ('seed-agent-task-cancelled', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'CANCELLED', 'Update all my descriptions', 'en', false, NULL, NULL, NULL, 0, NULL, NULL, 0, 0, now() - interval '5 days', now() - interval '5 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_steps (id, task_id, position, tool, arguments, outcome, status, error_code, created_at)
VALUES
    ('seed-agent-step-1', 'seed-agent-task-completed', 1, 'get_creation_context', '{}', '{"city":"GOMA"}', 'OK', NULL, now() - interval '3 days'),
    ('seed-agent-step-2', 'seed-agent-task-completed', 2, 'find_properties', '{"search":"lake"}', '{"total":1}', 'OK', NULL, now() - interval '3 days'),
    ('seed-agent-step-3', 'seed-agent-task-completed', 3, 'create_listing_draft', '{"listingType":"RENT_LONG"}', NULL, 'ERROR', 'OFFER_INVALID_KIND', now() - interval '3 days'),
    ('seed-agent-step-4', 'seed-agent-task-completed', 4, 'finish', '{}', '{}', 'OK', NULL, now() - interval '3 days'),
    ('seed-agent-step-5', 'seed-agent-task-needs-info', 1, 'get_creation_context', '{}', '{"city":"GOMA"}', 'OK', NULL, now() - interval '2 hours'),
    ('seed-agent-step-6', 'seed-agent-task-needs-info', 2, 'ask_owner', '{"prompt":"What is the sale price in CDF?"}', '{}', 'OK', NULL, now() - interval '2 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_questions (id, task_id, field_path, prompt, status, answer, created_at, answered_at)
VALUES
    ('seed-agent-question-open', 'seed-agent-task-needs-info', 'price', 'What is the sale price in CDF?', 'OPEN', NULL, now() - interval '2 hours', NULL),
    ('seed-agent-question-answered', 'seed-agent-task-completed', 'neighborhood', 'Which neighbourhood is the apartment in?', 'ANSWERED', 'Himbi', now() - interval '3 days', now() - interval '3 days')
ON CONFLICT (id) DO NOTHING;
