CREATE TABLE identity_password_reset_otp (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES identity_users (id) ON DELETE CASCADE,
    channel text NOT NULL CHECK (channel IN ('email', 'whatsapp')),
    destination text NOT NULL,
    code_digest bytea NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    issued_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    proof_digest bytea,
    verified_until timestamptz,
    UNIQUE (channel, destination),
    CHECK ((proof_digest IS NULL) = (verified_until IS NULL))
);

CREATE INDEX identity_password_reset_otp_user_idx ON identity_password_reset_otp (user_id);
