INSERT INTO agent_attachments (id, task_id, position, file_name, mime_type, size_bytes, storage_key, attached_type, attached_id, created_at)
VALUES
    ('seed-agent-att-1', 'seed-agent-task-completed', 1, 'house-family-street.jpg', 'image/jpeg', 251223, 'goma/offers/seed-omedia-goma-house-himbi-1.jpg', 'offer', 'seed-offer-goma-house-himbi', now() - interval '3 days'),
    ('seed-agent-att-2', 'seed-agent-task-queued', 1, 'villa-lawn.jpg', 'image/jpeg', 180000, 'goma/offers/seed-omedia-goma-house-himbi-1.jpg', NULL, NULL, now() - interval '1 minute')
ON CONFLICT (id) DO NOTHING;
