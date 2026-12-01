CREATE TABLE identity_auth_events (
    id bigserial PRIMARY KEY,
    scope text NOT NULL,
    subject text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX identity_auth_events_lookup_idx ON identity_auth_events (scope, subject, created_at DESC);
CREATE INDEX identity_auth_events_age_idx ON identity_auth_events (created_at);

CREATE TABLE identity_used_challenges (
    token_digest text PRIMARY KEY,
    used_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX identity_used_challenges_age_idx ON identity_used_challenges (used_at);
