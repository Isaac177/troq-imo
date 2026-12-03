ALTER TABLE notifications ADD COLUMN in_app boolean NOT NULL DEFAULT true;
CREATE INDEX notifications_user_visible_idx ON notifications (user_id, created_at DESC) WHERE in_app AND deleted_at IS NULL;
