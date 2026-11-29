CREATE TABLE agent_credit_packs (
    credits integer PRIMARY KEY CHECK (credits > 0),
    active boolean NOT NULL DEFAULT true,
    sort_order integer NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO agent_credit_packs (credits, active, sort_order)
VALUES (100, true, 1), (500, true, 2), (1000, true, 3), (5000, true, 4);

CREATE TABLE agent_credit_purchases (
    id text PRIMARY KEY,
    city_id text NOT NULL,
    owner_id text NOT NULL REFERENCES owners (id),
    user_id text NOT NULL,
    credits integer NOT NULL CHECK (credits > 0),
    cdf_per_credit integer NOT NULL CHECK (cdf_per_credit > 0),
    amount_cdf bigint NOT NULL CHECK (amount_cdf > 0),
    provider text NOT NULL CHECK (provider IN ('MPESA', 'ORANGE', 'AIRTEL')),
    phone text NOT NULL,
    status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED')),
    payment_ref text,
    reason text,
    ledger_id text REFERENCES agent_credit_ledger (id),
    idempotency_key text,
    decided_by text,
    decided_at timestamptz,
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX agent_credit_purchases_owner_idx ON agent_credit_purchases (owner_id, created_at DESC);
CREATE INDEX agent_credit_purchases_queue_idx ON agent_credit_purchases (city_id, status, created_at DESC);
CREATE UNIQUE INDEX agent_credit_purchases_idempotency_idx ON agent_credit_purchases (owner_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
