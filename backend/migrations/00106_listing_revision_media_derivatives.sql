ALTER TABLE listing_revision_media
    ADD COLUMN public_key text,
    ADD COLUMN width integer CHECK (width IS NULL OR width > 0),
    ADD COLUMN height integer CHECK (height IS NULL OR height > 0),
    ADD COLUMN derivatives jsonb NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN processing_status text NOT NULL DEFAULT 'PROCESSING'
        CHECK (processing_status IN ('READY', 'PROCESSING', 'FAILED')),
    ADD COLUMN content_hash text CHECK (content_hash IS NULL OR content_hash ~ '^[0-9a-f]{64}$');

UPDATE listing_revision_media m
SET public_key = 'public/' || split_part(m.storage_key, '/', 1) || '/' || r.listing_id || '/'
    || regexp_replace(substring(m.storage_key from '[^/]+$'), '\.[^.]*$', '')
FROM listing_revisions r
WHERE r.id = m.revision_id AND m.storage_key IS NOT NULL AND m.public_key IS NULL;

UPDATE listing_revision_media SET processing_status = 'FAILED' WHERE storage_key IS NULL;

CREATE INDEX listing_revision_media_public_key_idx ON listing_revision_media (public_key) WHERE public_key IS NOT NULL;
CREATE INDEX listing_revision_media_processing_idx ON listing_revision_media (created_at, id)
    WHERE processing_status = 'PROCESSING' AND storage_key IS NOT NULL;
CREATE INDEX listing_revision_media_content_hash_idx ON listing_revision_media (content_hash) WHERE content_hash IS NOT NULL;
