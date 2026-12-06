CREATE TABLE stay_credit_topups (
    id text PRIMARY KEY,
    city_id text NOT NULL REFERENCES cities (code),
    "operatorId" text NOT NULL REFERENCES owners (id),
    reference text NOT NULL UNIQUE,
    amount numeric(14,2) NOT NULL CHECK (amount > 0),
    provider text NOT NULL CHECK (provider IN ('MPESA', 'ORANGE', 'AIRTEL')),
    phone text NOT NULL,
    state text NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING', 'COMPLETED', 'FAILED')),
    "depositId" text,
    reason text,
    "requestedByUserId" text NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "settledAt" timestamptz,
    "updatedAt" timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT stay_credit_topups_settled_check CHECK ((state = 'PENDING') = ("settledAt" IS NULL))
);

CREATE INDEX stay_credit_topups_operator_idx ON stay_credit_topups ("operatorId", "createdAt" DESC);
CREATE INDEX stay_credit_topups_pending_idx ON stay_credit_topups ("operatorId") WHERE state = 'PENDING';
