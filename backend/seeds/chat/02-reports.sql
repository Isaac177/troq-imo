INSERT INTO chat_reports (id, city_id, conversation_id, message_id, reporter_user_id, reported_user_id, reason_code, note, status, resolved_by, resolved_at, created_at)
VALUES
    ('seed-creport-open', 'GOMA', 'seed-chat-support-buyer-2', 'seed-cmsg-support-buyer-2-2', 'seed-user-goma-buyer-2', 'seed-user-platform-support', 'OTHER', 'The answer did not address my question about the hidden number.', 'OPEN', NULL, NULL, now() - interval '2 hours'),
    ('seed-creport-dismissed', 'GOMA', 'seed-chat-support-buyer-closed', 'seed-cmsg-support-closed-2', 'seed-user-goma-buyer', 'seed-user-platform-support', 'OFFENSIVE', NULL, 'DISMISSED', 'seed-user-platform-support', now() - interval '17 days', now() - interval '18 days'),
    ('seed-creport-actioned', 'GOMA', 'seed-chat-support-owner-lake', NULL, 'seed-user-goma-owner', NULL, 'SPAM', 'Repeated automated messages about credit packs.', 'ACTIONED', 'seed-user-platform-support', now() - interval '10 hours', now() - interval '16 hours')
ON CONFLICT (id) DO NOTHING;
