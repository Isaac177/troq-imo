CREATE TABLE IF NOT EXISTS host_payout_accounts (
    host_id text PRIMARY KEY REFERENCES hosts (id),
    city_id text NOT NULL,
    method text NOT NULL CHECK (method IN ('MOBILE_MONEY', 'BANK_TRANSFER')),
    account_name text NOT NULL,
    account_number text NOT NULL,
    provider text,
    branch text,
    version integer NOT NULL DEFAULT 1,
    updated_by_user_id text NOT NULL REFERENCES identity_users (id),
    updated_at timestamptz NOT NULL DEFAULT now()
);
