ALTER TABLE agent_tasks
    ADD COLUMN kind text NOT NULL DEFAULT 'CHAT' CHECK (kind IN ('CHAT', 'FIELD_ASSIST'));

CREATE INDEX agent_tasks_kind_idx ON agent_tasks (city_id, user_id, kind, updated_at DESC);
