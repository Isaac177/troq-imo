CREATE TABLE agent_attachments (
    id text PRIMARY KEY,
    task_id text NOT NULL REFERENCES agent_tasks (id) ON DELETE CASCADE,
    position integer NOT NULL,
    file_name text NOT NULL,
    mime_type varchar(80) NOT NULL,
    size_bytes integer NOT NULL CHECK (size_bytes > 0),
    storage_key text NOT NULL,
    attached_type text CHECK (attached_type IN ('property', 'offer')),
    attached_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (task_id, position)
);

CREATE INDEX agent_attachments_storage_key_idx ON agent_attachments (storage_key);

ALTER TABLE agent_observations DROP CONSTRAINT agent_observations_record_type_check;
ALTER TABLE agent_observations ADD CONSTRAINT agent_observations_record_type_check
    CHECK (record_type IN ('property_media', 'offer_media', 'agent_attachment'));
