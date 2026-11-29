ALTER TABLE agent_tasks ADD COLUMN forgotten_at timestamptz;

CREATE INDEX agent_tasks_retention_idx ON agent_tasks (created_at) WHERE forgotten_at IS NULL AND status IN ('COMPLETED', 'READY_FOR_REVIEW', 'FAILED', 'CANCELLED');
