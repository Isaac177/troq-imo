CREATE FUNCTION realtime_chat_read() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    conv chat_conversations;
BEGIN
    SELECT * INTO conv FROM chat_conversations WHERE id = NEW.conversation_id;
    IF FOUND THEN
        PERFORM realtime_emit(
            realtime_chat_rooms(conv),
            'chat.read',
            jsonb_build_object('conversationId', NEW.conversation_id, 'userId', NEW.user_id, 'readAt', NEW.last_read_at)
        );
    END IF;
    RETURN NEW;
END
$$;

CREATE TRIGGER chat_reads_realtime AFTER INSERT OR UPDATE ON chat_reads
FOR EACH ROW EXECUTE FUNCTION realtime_chat_read();
