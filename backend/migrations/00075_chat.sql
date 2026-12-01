CREATE TABLE chat_conversations (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    record_number bigint NOT NULL,
    kind text NOT NULL CHECK (kind IN ('POST', 'RESERVATION', 'SUPPORT', 'DIRECT')),
    subject_type text CHECK (subject_type IN ('OFFER', 'RESERVATION')),
    subject_id text,
    user_id text REFERENCES identity_users (id),
    owner_id text REFERENCES owners (id),
    status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
    assigned_staff_id text REFERENCES identity_users (id),
    created_by text NOT NULL REFERENCES identity_users (id),
    created_at timestamptz NOT NULL DEFAULT now(),
    last_message_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT chat_conversations_shape_check CHECK (
        (kind IN ('POST', 'RESERVATION') AND user_id IS NOT NULL AND owner_id IS NOT NULL AND subject_id IS NOT NULL AND subject_type IS NOT NULL)
        OR (kind IN ('SUPPORT', 'DIRECT') AND (user_id IS NULL) <> (owner_id IS NULL) AND subject_id IS NULL AND subject_type IS NULL)
    )
);

CREATE UNIQUE INDEX chat_conversations_record_number_key ON chat_conversations (city_id, record_number);
CREATE UNIQUE INDEX chat_conversations_post_key ON chat_conversations (subject_id, user_id) WHERE kind = 'POST';
CREATE UNIQUE INDEX chat_conversations_reservation_key ON chat_conversations (subject_id) WHERE kind = 'RESERVATION';
CREATE UNIQUE INDEX chat_conversations_support_user_key ON chat_conversations (user_id) WHERE kind IN ('SUPPORT', 'DIRECT') AND status = 'OPEN' AND user_id IS NOT NULL;
CREATE UNIQUE INDEX chat_conversations_support_owner_key ON chat_conversations (owner_id) WHERE kind IN ('SUPPORT', 'DIRECT') AND status = 'OPEN' AND owner_id IS NOT NULL;
CREATE INDEX chat_conversations_user_idx ON chat_conversations (user_id, last_message_at DESC) WHERE user_id IS NOT NULL;
CREATE INDEX chat_conversations_owner_idx ON chat_conversations (owner_id, last_message_at DESC) WHERE owner_id IS NOT NULL;
CREATE INDEX chat_conversations_queue_idx ON chat_conversations (city_id, status, last_message_at DESC) WHERE kind IN ('SUPPORT', 'DIRECT');

CREATE TABLE chat_messages (
    id text PRIMARY KEY,
    conversation_id text NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    sender_user_id text NOT NULL REFERENCES identity_users (id),
    sender_side text NOT NULL CHECK (sender_side IN ('USER', 'OWNER', 'STAFF')),
    body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
    kind text NOT NULL DEFAULT 'TEXT' CHECK (kind IN ('TEXT', 'SYSTEM')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_messages_conversation_idx ON chat_messages (conversation_id, created_at, id);
CREATE INDEX chat_messages_sender_idx ON chat_messages (sender_user_id, created_at DESC);

CREATE TABLE chat_reads (
    conversation_id text NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES identity_users (id) ON DELETE CASCADE,
    last_read_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE TRIGGER chat_conversations_record_number BEFORE INSERT ON chat_conversations
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('CONVERSATION');

WITH source AS (
    SELECT 'chat-' || t.id AS id, t.city_id, 'POST' AS kind, 'OFFER' AS subject_type, t.offer_id AS subject_id,
           t.owner_id, t.buyer_user_id AS user_id, t.buyer_user_id AS created_by, t.created_at, t.last_message_at
    FROM offer_threads t
    UNION ALL
    SELECT 'chat-res-' || r.id, r.city_id, 'RESERVATION', 'RESERVATION', r.id,
           r."operatorId", r."guestUserId", r."guestUserId", MIN(m."createdAt"), MAX(m."createdAt")
    FROM stay_reservations r JOIN stay_reservation_messages m ON m."reservationId" = r.id
    WHERE EXISTS (SELECT 1 FROM identity_users g WHERE g.id = r."guestUserId")
    GROUP BY r.id
)
INSERT INTO chat_conversations (id, city_id, record_number, kind, subject_type, subject_id, owner_id, user_id, created_by, created_at, last_message_at)
SELECT id, city_id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id), kind, subject_type, subject_id,
       owner_id, user_id, created_by, created_at, last_message_at
FROM source;

INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'CONVERSATION', city_id, MAX(record_number) FROM chat_conversations GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, kind, created_at)
SELECT 'cmsg-' || m.id, 'chat-' || m.thread_id, m.sender_user_id,
       CASE m.sender_role WHEN 'BUYER' THEN 'USER' ELSE 'OWNER' END, m.body, 'TEXT', m.created_at
FROM offer_messages m
WHERE EXISTS (SELECT 1 FROM chat_conversations c WHERE c.id = 'chat-' || m.thread_id)
  AND EXISTS (SELECT 1 FROM identity_users s WHERE s.id = m.sender_user_id);

INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, kind, created_at)
SELECT 'cmsg-' || m.id, 'chat-res-' || m."reservationId", m."senderUserId",
       CASE m."senderRole" WHEN 'GUEST' THEN 'USER' ELSE 'OWNER' END, m.body, 'TEXT', m."createdAt"
FROM stay_reservation_messages m
WHERE EXISTS (SELECT 1 FROM chat_conversations c WHERE c.id = 'chat-res-' || m."reservationId")
  AND EXISTS (SELECT 1 FROM identity_users s WHERE s.id = m."senderUserId");

INSERT INTO chat_reads (conversation_id, user_id, last_read_at)
SELECT c.id, c.user_id, now() FROM chat_conversations c WHERE c.user_id IS NOT NULL
UNION
SELECT c.id, m.user_id, now() FROM chat_conversations c
JOIN owner_members m ON m.owner_id = c.owner_id AND m.status = 'ACTIVE'
WHERE c.owner_id IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE FUNCTION chat_mirror_offer_thread() RETURNS trigger AS $$
BEGIN
    INSERT INTO chat_conversations (id, city_id, kind, subject_type, subject_id, owner_id, user_id, created_by, created_at, last_message_at)
    VALUES ('chat-' || NEW.id, NEW.city_id, 'POST', 'OFFER', NEW.offer_id, NEW.owner_id, NEW.buyer_user_id, NEW.buyer_user_id, NEW.created_at, NEW.last_message_at)
    ON CONFLICT DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE FUNCTION chat_mirror_offer_message() RETURNS trigger AS $$
DECLARE conv text;
BEGIN
    SELECT c.id INTO conv FROM chat_conversations c JOIN offer_threads t ON t.id = NEW.thread_id
    WHERE c.kind = 'POST' AND c.subject_id = t.offer_id AND c.user_id = t.buyer_user_id;
    IF conv IS NULL OR NOT EXISTS (SELECT 1 FROM identity_users s WHERE s.id = NEW.sender_user_id) THEN
        RETURN NEW;
    END IF;
    INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, kind, created_at)
    VALUES ('cmsg-' || NEW.id, conv, NEW.sender_user_id, CASE NEW.sender_role WHEN 'BUYER' THEN 'USER' ELSE 'OWNER' END, NEW.body, 'TEXT', NEW.created_at)
    ON CONFLICT DO NOTHING;
    UPDATE chat_conversations SET last_message_at = GREATEST(last_message_at, NEW.created_at) WHERE id = conv;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE FUNCTION chat_mirror_reservation_message() RETURNS trigger AS $$
DECLARE conv text;
DECLARE party record;
BEGIN
    SELECT c.id INTO conv FROM chat_conversations c WHERE c.kind = 'RESERVATION' AND c.subject_id = NEW."reservationId";
    IF conv IS NULL THEN
        SELECT "guestUserId" AS guest, "operatorId" AS owner, city_id INTO party FROM stay_reservations WHERE id = NEW."reservationId";
        IF party.guest IS NULL OR NOT EXISTS (SELECT 1 FROM identity_users g WHERE g.id = party.guest) THEN
            RETURN NEW;
        END IF;
        conv := 'chat-res-' || NEW."reservationId";
        INSERT INTO chat_conversations (id, city_id, kind, subject_type, subject_id, owner_id, user_id, created_by, created_at, last_message_at)
        VALUES (conv, party.city_id, 'RESERVATION', 'RESERVATION', NEW."reservationId", party.owner, party.guest, party.guest, NEW."createdAt", NEW."createdAt")
        ON CONFLICT DO NOTHING;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM identity_users s WHERE s.id = NEW."senderUserId") THEN
        RETURN NEW;
    END IF;
    INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, kind, created_at)
    VALUES ('cmsg-' || NEW.id, conv, NEW."senderUserId", CASE NEW."senderRole" WHEN 'GUEST' THEN 'USER' ELSE 'OWNER' END, NEW.body, 'TEXT', NEW."createdAt")
    ON CONFLICT DO NOTHING;
    UPDATE chat_conversations SET last_message_at = GREATEST(last_message_at, NEW."createdAt") WHERE id = conv;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER offer_threads_chat_mirror AFTER INSERT ON offer_threads
    FOR EACH ROW EXECUTE FUNCTION chat_mirror_offer_thread();
CREATE TRIGGER offer_messages_chat_mirror AFTER INSERT ON offer_messages
    FOR EACH ROW EXECUTE FUNCTION chat_mirror_offer_message();
CREATE TRIGGER stay_reservation_messages_chat_mirror AFTER INSERT ON stay_reservation_messages
    FOR EACH ROW EXECUTE FUNCTION chat_mirror_reservation_message();
