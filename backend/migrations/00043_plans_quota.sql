CREATE TABLE plans (
    id text PRIMARY KEY,
    code varchar(32) NOT NULL UNIQUE,
    name_en varchar(80) NOT NULL,
    name_fr varchar(80) NOT NULL,
    active_offer_limit integer NOT NULL CHECK (active_offer_limit >= 1),
    price_cdf bigint NOT NULL CHECK (price_cdf >= 0),
    period_days integer CHECK (period_days IS NULL OR period_days >= 1),
    is_free boolean NOT NULL DEFAULT false,
    position integer NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ARCHIVED')),
    version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT plans_free_price_check CHECK (NOT is_free OR (price_cdf = 0 AND period_days IS NULL)),
    CONSTRAINT plans_paid_period_check CHECK (is_free OR period_days IS NOT NULL)
);

CREATE UNIQUE INDEX plans_single_free_idx ON plans ((is_free)) WHERE is_free;
CREATE INDEX plans_status_position_idx ON plans (status, position, id);

CREATE TABLE owner_plan_subscriptions (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    owner_id text NOT NULL REFERENCES owners (id),
    plan_id text NOT NULL REFERENCES plans (id),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CANCELLED')),
    started_at timestamptz NOT NULL DEFAULT now(),
    ends_at timestamptz,
    payment_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX owner_plan_subscriptions_active_idx ON owner_plan_subscriptions (owner_id) WHERE status = 'ACTIVE';
CREATE INDEX owner_plan_subscriptions_ends_idx ON owner_plan_subscriptions (ends_at) WHERE status = 'ACTIVE' AND ends_at IS NOT NULL;
CREATE INDEX owner_plan_subscriptions_owner_idx ON owner_plan_subscriptions (owner_id, created_at DESC, id);

CREATE TABLE plan_payments (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    owner_id text NOT NULL REFERENCES owners (id),
    plan_id text NOT NULL REFERENCES plans (id),
    amount_cdf bigint NOT NULL CHECK (amount_cdf >= 0),
    status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
    method text NOT NULL DEFAULT 'MANUAL' CHECK (method IN ('MANUAL')),
    payment_ref varchar(80),
    note varchar(500),
    reason_code varchar(48),
    requested_by text NOT NULL,
    decided_by text,
    decided_at timestamptz,
    version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT plan_payments_decided_check CHECK (status = 'PENDING' OR status = 'CANCELLED' OR (decided_by IS NOT NULL AND decided_at IS NOT NULL)),
    CONSTRAINT plan_payments_approved_ref_check CHECK (status <> 'APPROVED' OR payment_ref IS NOT NULL)
);

CREATE UNIQUE INDEX plan_payments_one_pending_idx ON plan_payments (owner_id) WHERE status = 'PENDING';
CREATE INDEX plan_payments_owner_idx ON plan_payments (owner_id, created_at DESC, id);
CREATE INDEX plan_payments_queue_idx ON plan_payments (city_id, status, created_at, id);

ALTER TABLE owner_plan_subscriptions
    ADD CONSTRAINT owner_plan_subscriptions_payment_fkey FOREIGN KEY (payment_id) REFERENCES plan_payments (id);

INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days, is_free, position)
VALUES ('plan-free', 'free', 'Free', 'Gratuit', 1, 0, NULL, true, 0);
