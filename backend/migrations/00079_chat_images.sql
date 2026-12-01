ALTER TABLE chat_messages ADD COLUMN image_key text;

ALTER TABLE chat_messages DROP CONSTRAINT chat_messages_body_check;

ALTER TABLE chat_messages ADD CONSTRAINT chat_messages_body_check
    CHECK (char_length(body) <= 2000 AND (char_length(body) >= 1 OR image_key IS NOT NULL));
