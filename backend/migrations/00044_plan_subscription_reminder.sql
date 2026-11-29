ALTER TABLE owner_plan_subscriptions ADD COLUMN reminder_sent_at timestamptz;

CREATE INDEX owner_plan_subscriptions_reminder_idx ON owner_plan_subscriptions (ends_at)
    WHERE status = 'ACTIVE' AND ends_at IS NOT NULL AND reminder_sent_at IS NULL;
