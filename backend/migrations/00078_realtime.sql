CREATE FUNCTION realtime_emit(p_rooms text[], p_event text, p_data jsonb) RETURNS void
LANGUAGE sql AS $$
    SELECT pg_notify('realtime', jsonb_build_object('rooms', to_jsonb(p_rooms), 'event', p_event, 'data', p_data)::text)
$$;

CREATE FUNCTION realtime_notification() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM realtime_emit(ARRAY['user:' || NEW.user_id], 'notification', jsonb_build_object('id', NEW.id, 'category', NEW.category, 'deepLink', NEW.deep_link));
    RETURN NEW;
END
$$;

CREATE TRIGGER notifications_realtime AFTER INSERT ON notifications
FOR EACH ROW EXECUTE FUNCTION realtime_notification();

CREATE FUNCTION realtime_chat_rooms(c chat_conversations) RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$
    SELECT array_remove(ARRAY[
        'conversation:' || c.id,
        'user:' || c.user_id,
        'owner:' || c.owner_id,
        CASE WHEN c.kind IN ('SUPPORT', 'DIRECT') THEN 'staff' END
    ], NULL)
$$;

CREATE FUNCTION realtime_chat_message() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    conv chat_conversations;
BEGIN
    SELECT * INTO conv FROM chat_conversations WHERE id = NEW.conversation_id;
    IF FOUND THEN
        PERFORM realtime_emit(realtime_chat_rooms(conv), 'chat.message', jsonb_build_object('conversationId', NEW.conversation_id, 'messageId', NEW.id, 'senderSide', NEW.sender_side));
    END IF;
    RETURN NEW;
END
$$;

CREATE TRIGGER chat_messages_realtime AFTER INSERT ON chat_messages
FOR EACH ROW EXECUTE FUNCTION realtime_chat_message();

CREATE FUNCTION realtime_chat_conversation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM realtime_emit(realtime_chat_rooms(NEW), 'chat.conversation', jsonb_build_object('conversationId', NEW.id, 'status', NEW.status, 'blockedSide', NEW.blocked_side));
    RETURN NEW;
END
$$;

CREATE TRIGGER chat_conversations_realtime AFTER UPDATE OF status, blocked_side, assigned_staff_id ON chat_conversations
FOR EACH ROW EXECUTE FUNCTION realtime_chat_conversation();
