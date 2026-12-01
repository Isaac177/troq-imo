ALTER TABLE identity_users
    ADD COLUMN avatar_key text,
    ADD COLUMN avatar_updated_at timestamptz;

ALTER TABLE owners
    ADD COLUMN logo_key text,
    ADD COLUMN logo_updated_at timestamptz;
