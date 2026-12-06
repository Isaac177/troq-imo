ALTER TABLE owners DROP CONSTRAINT owners_status_check;
ALTER TABLE owners ADD CONSTRAINT owners_status_check CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DELETED'));

ALTER TABLE owners
    ADD COLUMN deleted_at timestamptz,
    ADD COLUMN deleted_by text,
    ADD COLUMN deletion_reason text,
    ADD COLUMN deleted_from_status text,
    ADD CONSTRAINT owners_deleted_at_check CHECK ((status = 'DELETED') = (deleted_at IS NOT NULL));

ALTER TABLE assets
    ADD COLUMN deleted_at timestamptz,
    ADD COLUMN deleted_by text,
    ADD COLUMN deletion_reason text,
    ADD COLUMN deleted_from_status text;

ALTER TABLE listings
    ADD COLUMN deleted_at timestamptz,
    ADD COLUMN deleted_by text,
    ADD COLUMN deletion_reason text,
    ADD COLUMN deleted_from_status text;

CREATE INDEX owners_deleted_idx ON owners (deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX assets_deleted_idx ON assets (deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX listings_deleted_idx ON listings (deleted_at) WHERE deleted_at IS NOT NULL;
