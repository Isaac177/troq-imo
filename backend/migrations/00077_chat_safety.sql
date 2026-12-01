ALTER TABLE chat_conversations
    ADD COLUMN blocked_side text CHECK (blocked_side IN ('USER', 'OWNER')),
    ADD COLUMN blocked_at timestamptz,
    ADD CONSTRAINT chat_conversations_block_check CHECK ((blocked_side IS NULL) = (blocked_at IS NULL));

CREATE TABLE chat_reports (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    conversation_id text NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    message_id text REFERENCES chat_messages (id) ON DELETE SET NULL,
    reporter_user_id text NOT NULL REFERENCES identity_users (id),
    reported_user_id text REFERENCES identity_users (id),
    reason_code text NOT NULL CHECK (reason_code IN ('SPAM', 'HARASSMENT', 'FRAUD', 'OFFENSIVE', 'OTHER')),
    note text CHECK (note IS NULL OR char_length(note) <= 500),
    status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'DISMISSED', 'ACTIONED')),
    resolved_by text REFERENCES identity_users (id),
    resolved_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT chat_reports_resolution_check CHECK ((status = 'OPEN') = (resolved_at IS NULL))
);

CREATE UNIQUE INDEX chat_reports_message_reporter_key ON chat_reports (reporter_user_id, message_id) WHERE message_id IS NOT NULL;
CREATE INDEX chat_reports_queue_idx ON chat_reports (city_id, status, created_at DESC);
