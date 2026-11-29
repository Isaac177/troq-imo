CREATE TABLE agent_credit_ledger (
    id text PRIMARY KEY,
    city_id text NOT NULL,
    owner_id text NOT NULL REFERENCES owners (id),
    reason text NOT NULL CHECK (reason IN ('CHARGE', 'ADJUSTMENT', 'RESERVE', 'TOPUP')),
    amount_cdf bigint NOT NULL,
    task_id text REFERENCES agent_tasks (id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX agent_credit_ledger_owner_idx ON agent_credit_ledger (city_id, owner_id, created_at DESC);
CREATE INDEX agent_credit_ledger_task_idx ON agent_credit_ledger (task_id) WHERE task_id IS NOT NULL;

CREATE TABLE agent_owner_terms (
    owner_id text PRIMARY KEY REFERENCES owners (id),
    cdf_per_credit integer CHECK (cdf_per_credit > 0),
    assistant_enabled boolean NOT NULL DEFAULT true,
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE agent_tasks ADD COLUMN credits integer NOT NULL DEFAULT 0;
ALTER TABLE agent_tasks ADD COLUMN cost_cdf bigint NOT NULL DEFAULT 0;
