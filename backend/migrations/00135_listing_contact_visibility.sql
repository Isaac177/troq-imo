ALTER TABLE listings
    ADD COLUMN hide_address boolean NOT NULL DEFAULT false,
    ADD COLUMN hide_phone boolean NOT NULL DEFAULT false;

ALTER TABLE listing_revisions
    ADD COLUMN hide_address boolean NOT NULL DEFAULT false,
    ADD COLUMN hide_phone boolean NOT NULL DEFAULT false;
