ALTER TABLE identity_users ADD COLUMN platform_owner boolean NOT NULL DEFAULT false;

UPDATE identity_users SET platform_owner = true
WHERE role = 'staff' AND id IN (
    SELECT user_id FROM identity_grants WHERE permission = 'users.manage' AND scope_type = 'PLATFORM' AND (expires_at IS NULL OR expires_at > now())
);
