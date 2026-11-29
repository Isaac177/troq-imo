CREATE TABLE agent_tasks (
    id text PRIMARY KEY,
    city_id text NOT NULL,
    owner_id text NOT NULL REFERENCES owners (id),
    user_id text NOT NULL,
    user_role text NOT NULL,
    status text NOT NULL CHECK (status IN ('QUEUED', 'WORKING', 'NEEDS_INFORMATION', 'READY_FOR_REVIEW', 'COMPLETED', 'FAILED', 'CANCELLED')),
    request text NOT NULL,
    locale text NOT NULL DEFAULT 'en',
    allow_submit boolean NOT NULL DEFAULT false,
    property_id text,
    offer_id text,
    summary text,
    error_code text,
    current_step text,
    step_count integer NOT NULL DEFAULT 0,
    retry_count integer NOT NULL DEFAULT 0,
    model text,
    provider text,
    prompt_version text NOT NULL DEFAULT 'v1',
    input_tokens bigint NOT NULL DEFAULT 0,
    output_tokens bigint NOT NULL DEFAULT 0,
    idempotency_key text,
    version integer NOT NULL DEFAULT 1,
    claimed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX agent_tasks_idempotency_idx ON agent_tasks (owner_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX agent_tasks_owner_idx ON agent_tasks (city_id, owner_id, updated_at DESC);
CREATE INDEX agent_tasks_queue_idx ON agent_tasks (status, updated_at) WHERE status IN ('QUEUED', 'WORKING');

CREATE TABLE agent_messages (
    id text PRIMARY KEY,
    task_id text NOT NULL REFERENCES agent_tasks (id) ON DELETE CASCADE,
    position integer NOT NULL,
    role text NOT NULL CHECK (role IN ('system', 'user', 'assistant', 'tool')),
    content jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (task_id, position)
);

CREATE TABLE agent_steps (
    id text PRIMARY KEY,
    task_id text NOT NULL REFERENCES agent_tasks (id) ON DELETE CASCADE,
    position integer NOT NULL,
    tool text NOT NULL,
    arguments jsonb NOT NULL DEFAULT '{}'::jsonb,
    outcome jsonb,
    status text NOT NULL CHECK (status IN ('OK', 'ERROR')),
    error_code text,
    record_type text,
    record_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (task_id, position)
);

CREATE TABLE agent_questions (
    id text PRIMARY KEY,
    task_id text NOT NULL REFERENCES agent_tasks (id) ON DELETE CASCADE,
    field_path text,
    prompt text NOT NULL,
    status text NOT NULL CHECK (status IN ('OPEN', 'ANSWERED')) DEFAULT 'OPEN',
    answer text,
    created_at timestamptz NOT NULL DEFAULT now(),
    answered_at timestamptz
);

CREATE INDEX agent_questions_task_idx ON agent_questions (task_id, created_at);
