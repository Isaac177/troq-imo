INSERT INTO agent_tasks (id, city_id, owner_id, user_id, user_role, status, request, locale, allow_submit, summary, current_step, step_count, model, provider, input_tokens, output_tokens, created_at, updated_at, forgotten_at)
VALUES
    ('seed-agent-task-table', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', 'Compare my draft posts and tell me which one is closest to ready', 'en', false,
     E'Here is where your draft posts stand.\n\n| Post | Price (CDF) | Photos | Blocker |\n| --- | ---: | ---: | --- |\n| Studio in Himbi | 800 000 | 3 | none |\n| Lakeside apartment | 850 000 | 0 | Photo required |\n| Plot near the airport | 30 000 000 | 2 | Description required |\n\n**Next steps**\n\n- Publish the studio post, it passes every check.\n- Add at least one photo to the lakeside apartment.\n- Write a French description for the plot.',
     'finish', 3, 'anthropic/claude-haiku-5.5', 'openrouter', 5200, 640, now() - interval '4 hours', now() - interval '4 hours', NULL),
    ('seed-agent-task-forgotten', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner', 'owner', 'COMPLETED', '', 'en', false, NULL,
     'finish', 0, 'anthropic/claude-haiku-5.5', 'openrouter', 3000, 300, now() - interval '200 days', now() - interval '199 days', now() - interval '10 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_steps (id, task_id, position, tool, arguments, outcome, status, error_code, created_at)
VALUES
    ('seed-agent-step-table-1', 'seed-agent-task-table', 1, 'get_creation_context', '{}', '{"city":"GOMA"}', 'OK', NULL, now() - interval '4 hours'),
    ('seed-agent-step-table-2', 'seed-agent-task-table', 2, 'find_properties', '{}', '{"total":3}', 'OK', NULL, now() - interval '4 hours'),
    ('seed-agent-step-table-3', 'seed-agent-task-table', 3, 'get_listing_readiness', '{}', '{"ready":false}', 'OK', NULL, now() - interval '4 hours')
ON CONFLICT (id) DO NOTHING;
