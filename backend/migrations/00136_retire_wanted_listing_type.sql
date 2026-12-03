UPDATE listings
SET status = 'REMOVED', removed_at = now(), paused_at = NULL, updated_at = now()
WHERE listing_type = 'WANTED' AND status <> 'REMOVED';

UPDATE categories
SET listing_types = array_remove(listing_types, 'WANTED'),
    allows_wanted = CASE WHEN parent_id IS NULL THEN false ELSE allows_wanted END
WHERE listing_types @> ARRAY['WANTED']::text[];

UPDATE categories
SET allows_wanted = false
WHERE parent_id IS NULL AND allows_wanted;
