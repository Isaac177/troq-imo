CREATE TABLE property_drafts (
    id text PRIMARY KEY,
    city_id text NOT NULL,
    owner_id text NOT NULL REFERENCES owners (id),
    user_id text NOT NULL,
    form jsonb NOT NULL DEFAULT '{}'::jsonb,
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (city_id, owner_id, user_id)
);

CREATE TABLE property_draft_photos (
    id text PRIMARY KEY,
    draft_id text NOT NULL REFERENCES property_drafts (id) ON DELETE CASCADE,
    position integer NOT NULL,
    file_name text NOT NULL,
    mime_type text NOT NULL,
    size_bytes integer NOT NULL,
    storage_key text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX property_draft_photos_draft_idx ON property_draft_photos (draft_id, position);
