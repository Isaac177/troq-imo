CREATE TABLE IF NOT EXISTS identity_agreement_versions (
    id text PRIMARY KEY,
    agreement_code text NOT NULL,
    version integer NOT NULL CHECK (version >= 1),
    status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'RETIRED')),
    title_en text NOT NULL,
    title_fr text NOT NULL,
    body_en text NOT NULL,
    body_fr text NOT NULL,
    published_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (agreement_code, version),
    CHECK ((status = 'DRAFT') = (published_at IS NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS identity_agreement_versions_one_published_idx
    ON identity_agreement_versions (agreement_code)
    WHERE status = 'PUBLISHED';

CREATE TABLE IF NOT EXISTS identity_agreement_acceptances (
    id text PRIMARY KEY,
    host_id text NOT NULL REFERENCES hosts (id),
    version_id text NOT NULL REFERENCES identity_agreement_versions (id),
    accepted_by_user_id text NOT NULL REFERENCES identity_users (id),
    accepted_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (host_id, version_id)
);

CREATE INDEX IF NOT EXISTS identity_agreement_acceptances_host_idx
    ON identity_agreement_acceptances (host_id, accepted_at DESC);

CREATE TABLE IF NOT EXISTS host_ownership_transfers (
    id text PRIMARY KEY,
    host_id text NOT NULL REFERENCES hosts (id),
    from_user_id text NOT NULL REFERENCES identity_users (id),
    to_user_id text NOT NULL REFERENCES identity_users (id),
    status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'CANCELLED')),
    requested_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    resolved_at timestamptz,
    CHECK (from_user_id <> to_user_id),
    CHECK ((status = 'PENDING') = (resolved_at IS NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS host_ownership_transfers_one_pending_idx
    ON host_ownership_transfers (host_id)
    WHERE status = 'PENDING';

CREATE INDEX IF NOT EXISTS host_ownership_transfers_target_idx
    ON host_ownership_transfers (to_user_id, status);
