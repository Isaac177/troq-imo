CREATE TABLE agent_evidence (
    id text PRIMARY KEY,
    task_id text NOT NULL REFERENCES agent_tasks (id) ON DELETE CASCADE,
    owner_id text NOT NULL REFERENCES owners (id),
    record_type text NOT NULL CHECK (record_type IN ('property', 'offer')),
    record_id text NOT NULL,
    field_path text NOT NULL,
    value text NOT NULL,
    source text NOT NULL CHECK (source IN ('owner_request', 'owner_answer', 'photo', 'existing_record')),
    detail text NOT NULL DEFAULT '',
    media_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
    confidence real CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
    needs_confirmation boolean NOT NULL DEFAULT false,
    status text NOT NULL DEFAULT 'PROPOSED' CHECK (status IN ('PROPOSED', 'CONFIRMED')),
    confirmed_by text,
    confirmed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (task_id, record_type, record_id, field_path)
);

CREATE INDEX agent_evidence_record_idx ON agent_evidence (record_type, record_id);
CREATE INDEX agent_evidence_task_idx ON agent_evidence (task_id, created_at);
