ALTER TABLE identity_users
    ADD COLUMN phone_verified_at timestamptz,
    ADD COLUMN deleted_at timestamptz,
    ADD COLUMN anonymized_at timestamptz;

UPDATE identity_users
SET phone_verified_at = created_at
WHERE phone IS NOT NULL AND phone <> '' AND password_hash IS NOT NULL;

ALTER TABLE identity_users DROP CONSTRAINT IF EXISTS identity_users_status_check;
ALTER TABLE identity_users
    ADD CONSTRAINT identity_users_status_check CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DELETED')),
    ADD CONSTRAINT identity_users_deletion_check CHECK ((status = 'DELETED') = (deleted_at IS NOT NULL));

CREATE INDEX identity_users_retention_idx
    ON identity_users (deleted_at)
    WHERE status = 'DELETED' AND anonymized_at IS NULL;
