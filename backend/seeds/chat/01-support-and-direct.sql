INSERT INTO chat_conversations (id, city_id, kind, user_id, owner_id, status, assigned_staff_id, created_by, created_at, last_message_at)
VALUES
    ('seed-chat-support-buyer-2', 'GOMA', 'SUPPORT', 'seed-user-goma-buyer-2', NULL, 'OPEN', 'seed-user-platform-support', 'seed-user-goma-buyer-2', now() - interval '2 days', now() - interval '3 hours'),
    ('seed-chat-support-buyer-closed', 'GOMA', 'SUPPORT', 'seed-user-goma-buyer', NULL, 'CLOSED', 'seed-user-platform-support', 'seed-user-goma-buyer', now() - interval '20 days', now() - interval '18 days'),
    ('seed-chat-support-owner-lake', 'GOMA', 'SUPPORT', NULL, 'seed-owner-goma-lake', 'OPEN', NULL, 'seed-user-goma-owner', now() - interval '1 day', now() - interval '20 minutes'),
    ('seed-chat-direct-owner-river', 'KIN', 'DIRECT', NULL, 'seed-owner-kin-river', 'OPEN', 'seed-user-platform-kin', 'seed-user-platform-kin', now() - interval '5 hours', now() - interval '5 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, created_at)
VALUES
    ('seed-cmsg-support-buyer-2-1', 'seed-chat-support-buyer-2', 'seed-user-goma-buyer-2', 'USER', 'Hello, I cannot see the number of a seller I contacted yesterday.', now() - interval '2 days'),
    ('seed-cmsg-support-buyer-2-2', 'seed-chat-support-buyer-2', 'seed-user-platform-support', 'STAFF', 'Hello Clarisse, numbers stay hidden until you reveal them while signed in. Can you tell us which post it was?', now() - interval '1 day 20 hours'),
    ('seed-cmsg-support-buyer-2-3', 'seed-chat-support-buyer-2', 'seed-user-goma-buyer-2', 'USER', 'It was the furnished house in Himbi. I reveal the number but nothing opens.', now() - interval '3 hours'),
    ('seed-cmsg-support-closed-1', 'seed-chat-support-buyer-closed', 'seed-user-goma-buyer', 'USER', 'How do I change the email on my account?', now() - interval '20 days'),
    ('seed-cmsg-support-closed-2', 'seed-chat-support-buyer-closed', 'seed-user-platform-support', 'STAFF', 'Open Account, then Security, and choose Change email. We send a code to the new address.', now() - interval '19 days'),
    ('seed-cmsg-support-closed-3', 'seed-chat-support-buyer-closed', 'seed-user-goma-buyer', 'USER', 'Done, thank you.', now() - interval '18 days'),
    ('seed-cmsg-support-owner-1', 'seed-chat-support-owner-lake', 'seed-user-goma-owner', 'OWNER', 'Our plan renewal shows as pending since this morning. Can you check the payment?', now() - interval '1 day'),
    ('seed-cmsg-support-owner-2', 'seed-chat-support-owner-lake', 'seed-user-platform-support', 'STAFF', 'We found it and approved the payment. Your posts stay live.', now() - interval '20 hours'),
    ('seed-cmsg-support-owner-3', 'seed-chat-support-owner-lake', 'seed-user-goma-owner', 'OWNER', 'Thank you. One more question about the credit packs.', now() - interval '20 minutes'),
    ('seed-cmsg-direct-river-1', 'seed-chat-direct-owner-river', 'seed-user-platform-kin', 'STAFF', 'Hello, your property documents expire next month. Please upload the renewed ones.', now() - interval '5 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_reads (conversation_id, user_id, last_read_at)
VALUES
    ('seed-chat-support-buyer-2', 'seed-user-goma-buyer-2', now() - interval '3 hours'),
    ('seed-chat-support-buyer-2', 'seed-user-platform-support', now() - interval '1 day 20 hours'),
    ('seed-chat-support-buyer-closed', 'seed-user-goma-buyer', now() - interval '18 days'),
    ('seed-chat-support-buyer-closed', 'seed-user-platform-support', now() - interval '18 days'),
    ('seed-chat-support-owner-lake', 'seed-user-goma-owner', now() - interval '20 minutes'),
    ('seed-chat-support-owner-lake', 'seed-user-platform-support', now() - interval '20 hours'),
    ('seed-chat-direct-owner-river', 'seed-user-platform-kin', now() - interval '5 hours')
ON CONFLICT (conversation_id, user_id) DO NOTHING;
