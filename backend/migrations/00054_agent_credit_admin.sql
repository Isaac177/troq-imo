CREATE TABLE agent_settings (
    key text PRIMARY KEY CHECK (key IN ('cdf_per_credit', 'tokens_per_credit')),
    value bigint NOT NULL CHECK (value > 0),
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE agent_credit_ledger ADD COLUMN credits integer;
ALTER TABLE agent_credit_ledger ADD COLUMN note text;
ALTER TABLE agent_credit_ledger ADD COLUMN created_by text;

UPDATE agent_credit_ledger l
SET credits = p.credits
FROM agent_credit_purchases p
WHERE p.ledger_id = l.id AND l.credits IS NULL;

ALTER TABLE agent_owner_terms ADD COLUMN updated_by text;

CREATE INDEX agent_credit_ledger_city_idx ON agent_credit_ledger (city_id, created_at DESC);
CREATE INDEX agent_tasks_city_created_idx ON agent_tasks (city_id, created_at DESC);
