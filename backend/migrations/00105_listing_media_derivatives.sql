ALTER TABLE listing_media
    ADD COLUMN public_key text,
    ADD COLUMN width integer CHECK (width IS NULL OR width > 0),
    ADD COLUMN height integer CHECK (height IS NULL OR height > 0),
    ADD COLUMN derivatives jsonb NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN processing_status text NOT NULL DEFAULT 'PROCESSING'
        CHECK (processing_status IN ('READY', 'PROCESSING', 'FAILED')),
    ADD COLUMN content_hash text CHECK (content_hash IS NULL OR content_hash ~ '^[0-9a-f]{64}$');

UPDATE listing_media
SET public_key = 'public/' || split_part(storage_key, '/', 1) || '/' || listing_id || '/'
    || regexp_replace(substring(storage_key from '[^/]+$'), '\.[^.]*$', '')
WHERE storage_key IS NOT NULL AND public_key IS NULL;

UPDATE listing_media SET processing_status = 'FAILED' WHERE storage_key IS NULL;

CREATE INDEX listing_media_public_key_idx ON listing_media (public_key) WHERE public_key IS NOT NULL;
CREATE INDEX listing_media_processing_idx ON listing_media (created_at, id)
    WHERE processing_status = 'PROCESSING' AND storage_key IS NOT NULL;
CREATE INDEX listing_media_content_hash_idx ON listing_media (content_hash) WHERE content_hash IS NOT NULL;
