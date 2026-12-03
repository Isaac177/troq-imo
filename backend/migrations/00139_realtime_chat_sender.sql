CREATE OR REPLACE FUNCTION realtime_chat_message() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    conv chat_conversations;
BEGIN
    SELECT * INTO conv FROM chat_conversations WHERE id = NEW.conversation_id;
    IF FOUND THEN
        PERFORM realtime_emit(
            realtime_chat_rooms(conv),
            'chat.message',
            jsonb_build_object('conversationId', NEW.conversation_id, 'messageId', NEW.id, 'senderSide', NEW.sender_side, 'senderUserId', NEW.sender_user_id)
        );
    END IF;
    RETURN NEW;
END
$$;
