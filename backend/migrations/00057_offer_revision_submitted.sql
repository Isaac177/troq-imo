ALTER TABLE offer_revisions ADD COLUMN submitted_at timestamptz;

UPDATE offer_revisions SET submitted_at = COALESCE(decided_at, created_at);
