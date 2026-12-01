CREATE TABLE owner_followers (
    user_id text NOT NULL REFERENCES identity_users (id) ON DELETE CASCADE,
    owner_id text NOT NULL REFERENCES owners (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, owner_id)
);

CREATE INDEX owner_followers_owner_idx ON owner_followers (owner_id, created_at);
