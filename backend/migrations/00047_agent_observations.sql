CREATE TABLE agent_observations (
    id text PRIMARY KEY,
    task_id text NOT NULL REFERENCES agent_tasks (id) ON DELETE CASCADE,
    record_type text NOT NULL CHECK (record_type IN ('property_media', 'offer_media')),
    record_id text NOT NULL,
    observation jsonb NOT NULL,
    model text,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (task_id, record_type, record_id)
);

CREATE INDEX agent_observations_task_idx ON agent_observations (task_id, created_at);
